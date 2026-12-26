import {refineM07R1} from './m07R2.ts';
import {validateM07} from './m07.ts';
import {defaultM07} from './m07.ts';
import {canonical} from './model.ts';
import {validateV2,type RepositoryV2} from './modelV2.ts';
import {appendRevision,createScheme} from './schemeOperations.ts';
import {m07Presets} from './m07.ts';
export function prepareM07(input:RepositoryV2){let d=validateV2(input);const p=d.projects.find(p=>p.id==='project:M07');if(!p)throw Error('请先登记项目动效目录');if(p.definitionId&&p.definitionId!=='definition:M07-v1')throw Error('M07已有其他契约，不会覆盖');if(!d.definitions.some(x=>x.id==='definition:M07-v1'))d.definitions.push({id:'definition:M07-v1',motionKind:'M07',contractVersion:1});p.definitionId='definition:M07-v1';for(const c of m07Presets()){const existing=d.schemes.find(s=>s.owner.kind==='project'&&s.owner.id===p.id&&s.name===c.name);if(existing){if(canonical(d.revisions.find(r=>r.schemeId===existing.id&&r.sequence===1)?.parameters)!==canonical(c.parameters))throw Error('M07同名方案内容不同，不覆盖');}else d=createScheme(d,{kind:'project',id:p.id},p.definitionId,c.name,c.parameters,1);}return validateV2(d);}

export function appendM07R2(input:RepositoryV2,schemeId:string,r1Id:string){
 const d=validateV2(input),s=d.schemes.find(s=>s.id===schemeId),r1=d.revisions.find(r=>r.id===r1Id&&r.schemeId===schemeId&&r.sequence===1);
 if(!s||s.owner.kind!=='project'||s.owner.id!=='project:M07'||s.definitionId!=='definition:M07-v1'||!r1)throw Error('R2必须来自M07原方案的已保存R1');
 if(canonical(r1.parameters)!==canonical(defaultM07()))throw Error('来源不是原始柔和展开R1，不能猜测或覆盖');
 const parameters=refineM07R1(validateM07(r1.parameters)),existing=d.revisions.find(r=>r.schemeId===schemeId&&r.sequence===2);
 if(existing){if(existing.parentId!==r1Id||canonical(existing.parameters)!==canonical(parameters))throw Error('已有其他R2，请保留并检查，不会覆盖');return d;}
 if(s.headRevisionId!==r1Id)throw Error('方案已有后续历史，不会覆盖或强行改名R2');
 return appendRevision(d,schemeId,parameters,r1.previewRate);
}
