import {storageKey,validatePlan,type Plan} from './plans.ts';
import {canonical,freezeDeep,type LabRepository} from './model.ts';
import {readRepository,commitRepository,type LabStorage} from './repository.ts';
export type LegacyPreview={sourceText:string,plans:Plan[],warnings:string[]};
export function previewLegacy(sourceText:string):LegacyPreview{
 if(sourceText.length>1_000_000)throw Error('旧方案源数据超过1MB');let input:unknown;try{input=JSON.parse(sourceText);}catch{throw Error('旧方案JSON格式错误');}
 const records=Array.isArray(input)?input:[input];if(records.length>100)throw Error('旧方案最多100个');const warnings:string[]=[];
 const plans=records.map((record,index)=>{if(!record||typeof record!=='object'||Array.isArray(record))throw Error('旧方案必须是对象');const copy={...record} as Record<string,unknown>;for(const [key,value]of [['previewRate',1],['status','experimental'],['updatedAt',copy.createdAt]] as const){if(!Object.hasOwn(copy,key)){copy[key]=value;warnings.push(`第${index+1}条缺少${key}，兼容值为${String(value)}`);}}const plan=validatePlan(copy);if(plan.status==='confirmed')warnings.push(`第${index+1}条旧confirmed仅保留来源，不授予新确认或集成状态`);return plan;});
 if(new Set(plans.map(p=>p.id)).size!==plans.length)throw Error('旧方案ID重复');return freezeDeep({sourceText,plans,warnings});
}
export function convertLegacy(preview:LegacyPreview,current:LabRepository,now=new Date().toISOString()):LabRepository{
 // 重新校验源文本，预览对象即使由外部构造也不能夹带额外参数。
 const verified=previewLegacy(preview.sourceText);if(canonical(verified)!==canonical(preview))throw Error('兼容预览已被修改，请重新检查');
 const next=structuredClone(current);if(!verified.plans.length)return next;
 const definitionId='definition:M01-v2',motionId='project:M01';
 if(!next.definitions.some(d=>d.id===definitionId))next.definitions.push({id:definitionId,motionKind:'M01',contractVersion:2});
 if(!next.projects.some(p=>p.id===motionId))next.projects.push({id:motionId,name:'侧栏选中块',component:'src/motion/SidebarSelection.tsx',module:'侧栏导航',definitionId,referenceIds:[]});
 const ids:string[]=[];
 for(const p of verified.plans){const schemeId='scheme:legacy:'+encodeURIComponent(p.id),revisionId='revision:legacy:'+encodeURIComponent(p.id);if(next.schemes.some(s=>s.id===schemeId)||next.revisions.some(r=>r.id===revisionId))throw Error('此旧方案已迁入，拒绝重复覆盖：'+p.name);ids.push(schemeId);next.schemes.push({id:schemeId,name:p.name,motionId,headRevisionId:revisionId,createdAt:p.createdAt});next.revisions.push({id:revisionId,schemeId,definitionId,parentId:null,sequence:1,parameters:structuredClone(p.motion),previewRate:p.previewRate,projectVersion:p.projectVersion,createdAt:p.updatedAt});}
 next.imports.push({id:'import:'+crypto.randomUUID(),sourceText:verified.sourceText,importedAt:now,schemeIds:ids});return next;
}
export function importLegacy(storage:LabStorage,preview:LegacyPreview,expectedRaw=readRepository(storage).raw){
 if(storage.getItem(storageKey)!==preview.sourceText)throw Error('旧存储已变化，请重新检查兼容结果');
 const current=readRepository(storage);if(current.raw!==expectedRaw)throw Error('新仓库已变化，请重新检查');
 return commitRepository(storage,convertLegacy(preview,current.data),expectedRaw);
}
