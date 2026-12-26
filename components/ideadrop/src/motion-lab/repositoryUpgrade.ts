import {canonical,freezeDeep,validateRepository} from './model.ts';
import {repositoryKey,type LabStorage} from './repository.ts';
import {validateV2,type RepositoryV2} from './modelV2.ts';
import {v2Key,browserExclusive,commitV2,type Exclusive} from './repositoryV2.ts';
export type UpgradePreview={sourceRaw:string,data:RepositoryV2};
export function previewUpgrade(storage:LabStorage):UpgradePreview{
 if(storage.getItem(v2Key)!==null)throw Error('V2已存在，拒绝重复升级或覆盖');const sourceRaw=storage.getItem(repositoryKey);if(sourceRaw===null)throw Error('A01旧仓库不存在，请先检查旧方案');const old=validateRepository(JSON.parse(sourceRaw));
 const data=validateV2({...old,formatVersion:2,references:old.references.map(r=>({...r,features:[],defaultDefinitionId:null})),schemes:old.schemes.map(s=>{const project=old.projects.find(p=>p.id===s.motionId);if(!project?.definitionId)throw Error('无法明确映射旧方案契约');return {id:s.id,name:s.name,owner:{kind:'project',id:s.motionId},definitionId:project.definitionId,headRevisionId:s.headRevisionId,createdAt:s.createdAt};}),upgrade:{sourceRaw,upgradedAt:new Date().toISOString()}});
 if(JSON.stringify(data).length>5_000_000)throw Error('保留完整来源后的V2数据超出容量限制，未写入任何数据');
 return freezeDeep({sourceRaw,data});
}
export async function confirmUpgrade(storage:LabStorage,preview:UpgradePreview,exclusive:Exclusive=browserExclusive){return commitV2(storage,preview.data,null,task=>exclusive(()=>{
 if(storage.getItem(v2Key)!==null)throw Error('V2已存在，拒绝重复升级');if(storage.getItem(repositoryKey)!==preview.sourceRaw)throw Error('A01旧仓库已变化，请重新预览');
 const fresh=previewUpgrade(storage);const expected={...fresh.data,upgrade:preview.data.upgrade};if(canonical(expected)!==canonical(preview.data)||preview.data.upgrade?.sourceRaw!==preview.sourceRaw)throw Error('升级预览已被修改');
 // 最后一次校验源键；旧A01写入方不参与V2锁，跨键不声称数据库事务。
 if(storage.getItem(repositoryKey)!==preview.sourceRaw)throw Error('A01旧仓库已变化');return task();
 }));}
