import {validateV2,type RepositoryV2} from './modelV2.ts';
import {createScheme} from './schemeOperations.ts';
import {pagePresets} from '../motion/pageMotion.ts';
import {canonical} from './model.ts';
export function prepareM06(input:RepositoryV2){let d=validateV2(input);const p=d.projects.find(v=>v.id==='project:M06'),id='definition:G2D-v1:page-content-v1';if(!p)throw Error('请先登记项目动效目录');if(p.definitionId&&p.definitionId!==id)throw Error('M06已有其他契约，不覆盖');if(!d.definitions.some(v=>v.id===id))d.definitions.push({id,motionKind:'G2D',contractVersion:1,adapter:'page-content-v1'});p.definitionId=id;
 for(const preset of pagePresets()){const existing=d.schemes.find(s=>s.owner.kind==='project'&&s.owner.id===p.id&&s.name===preset.name);if(existing){if(canonical(d.revisions.find(r=>r.schemeId===existing.id&&r.sequence===1)?.parameters)!==canonical(preset.value))throw Error('同名M06方案不同，不覆盖');}else d=createScheme(d,{kind:'project',id:p.id},id,preset.name,preset.value,1);}return validateV2(d);
}
