import {validateV2,type RepositoryV2} from './modelV2.ts';import {createScheme} from './schemeOperations.ts';
function nameCheck(name:string){if(!name.trim()||name.trim().length>160)throw Error('方案名称需为1至160字');return name.trim();}
export function renameAssetScheme(input:RepositoryV2,id:string,name:string){const d=validateV2(input),s=d.schemes.find(s=>s.id===id);if(!s)throw Error('方案不存在');s.name=nameCheck(name);return validateV2(d);}
export function copyAssetScheme(input:RepositoryV2,id:string,revisionId:string,name:string){const d=validateV2(input),s=d.schemes.find(s=>s.id===id),r=d.revisions.find(r=>r.id===revisionId&&r.schemeId===id);if(!s||!r)throw Error('复制来源必须是该方案的已保存版本');return createScheme(d,s.owner,s.definitionId,nameCheck(name),r.parameters,r.previewRate);}
