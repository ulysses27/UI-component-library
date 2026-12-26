import {rates,validateMotion,type MotionConfig} from './plans.ts';
export type MotionParameters=MotionConfig;
export type ProjectMotion={id:string,name:string,component:string,module:string,definitionId:string|null,referenceIds:string[]};
export type ReferenceMotion={id:string,name:string,sourceType:'url'|'image'|'video'|'text',source:string};
export type MotionDefinition={id:string,motionKind:'M01',contractVersion:2};
export type MotionScheme={id:string,name:string,motionId:string,headRevisionId:string,createdAt:string};
export type MotionRevision={id:string,schemeId:string,definitionId:string,parentId:string|null,sequence:number,parameters:MotionParameters,previewRate:number,projectVersion:string,createdAt:string};
export type ConfirmedRevision={id:string,revisionId:string,confirmedAt:string};
export type LegacyReceipt={id:string,sourceText:string,importedAt:string,schemeIds:string[]};
export type LabRepository={formatVersion:1,projects:ProjectMotion[],references:ReferenceMotion[],definitions:MotionDefinition[],schemes:MotionScheme[],revisions:MotionRevision[],confirmations:ConfirmedRevision[],imports:LegacyReceipt[]};
export const emptyRepository=():LabRepository=>({formatVersion:1,projects:[],references:[],definitions:[],schemes:[],revisions:[],confirmations:[],imports:[]});
export function exact(value:unknown,fields:string[]):Record<string,unknown>{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('记录必须是对象');const o=value as Record<string,unknown>;
 if(Object.keys(o).length!==fields.length||Object.keys(o).some(k=>!fields.includes(k)))throw Error('记录存在未知或缺失字段');return o;
}
function text(v:unknown){if(typeof v!=='string'||!v.trim()||v.length>1_000_000)throw Error('字符串字段无效');}
function date(v:unknown){text(v);if(!/^\d{4}-\d{2}-\d{2}T/.test(v as string)||!Number.isFinite(Date.parse(v as string)))throw Error('时间无效');}
function id(v:unknown,prefix:string){text(v);if(!(v as string).startsWith(prefix+':')||(v as string).length<=prefix.length+1)throw Error('身份命名空间无效：'+prefix);}
function list(v:unknown):unknown[]{if(!Array.isArray(v)||v.length>10000)throw Error('列表无效或过大');return v;}
function strings(v:unknown){for(const s of list(v))text(s);if(new Set(v as string[]).size!==(v as string[]).length)throw Error('关联ID重复');}
export function validateRepository(input:unknown):LabRepository{
 const root=exact(input,['formatVersion','projects','references','definitions','schemes','revisions','confirmations','imports']);if(root.formatVersion!==1)throw Error('新仓库格式版本不兼容');
 const fields={projects:['id','name','component','module','definitionId','referenceIds'],references:['id','name','sourceType','source'],definitions:['id','motionKind','contractVersion'],schemes:['id','name','motionId','headRevisionId','createdAt'],revisions:['id','schemeId','definitionId','parentId','sequence','parameters','previewRate','projectVersion','createdAt'],confirmations:['id','revisionId','confirmedAt'],imports:['id','sourceText','importedAt','schemeIds']};
 const prefix={projects:'project',references:'reference',definitions:'definition',schemes:'scheme',revisions:'revision',confirmations:'confirmation',imports:'import'};
 const all=new Set();for(const key of Object.keys(fields) as (keyof typeof fields)[]){for(const value of list(root[key])){const o=exact(value,fields[key]);id(o.id,prefix[key]);if(all.has(o.id))throw Error('ID重复');all.add(o.id);}}
 const r=input as LabRepository,has=(rows:{id:string}[],value:string)=>rows.some(o=>o.id===value);
 for(const p of r.projects){text(p.name);text(p.component);text(p.module);strings(p.referenceIds);if(p.definitionId!==null&&!has(r.definitions,p.definitionId))throw Error('项目动效定义不存在');for(const ref of p.referenceIds)if(!has(r.references,ref))throw Error('参考动效不存在');}
 for(const ref of r.references){text(ref.name);text(ref.source);if(!['url','image','video','text'].includes(ref.sourceType))throw Error('参考来源类型无效');}
 for(const d of r.definitions)if(d.motionKind!=='M01'||d.contractVersion!==2)throw Error('当前仓库只支持M01-v2参数定义，其他定义尚未接入');
 for(const s of r.schemes){text(s.name);date(s.createdAt);if(!has(r.projects,s.motionId))throw Error('方案所属项目动效不存在');const head=r.revisions.find(v=>v.id===s.headRevisionId);if(!head||head.schemeId!==s.id)throw Error('方案头修订无效');}
 for(const v of r.revisions){const s=r.schemes.find(s=>s.id===v.schemeId),p=r.projects.find(p=>p.id===s?.motionId);if(!s||!has(r.definitions,v.definitionId)||p?.definitionId!==v.definitionId)throw Error('修订关系或参数定义不匹配');validateMotion(v.parameters);if(!rates.includes(v.previewRate))throw Error('修订倍率无效');if(v.projectVersion!=='0.6.0')throw Error('修订项目版本不兼容');date(v.createdAt);if(!Number.isInteger(v.sequence)||v.sequence<1)throw Error('修订序号无效');const parent=r.revisions.find(x=>x.id===v.parentId);if(v.parentId===null){if(v.sequence!==1)throw Error('初始修订序号必须为1');}else if(!parent||parent.schemeId!==v.schemeId||parent.sequence+1!==v.sequence)throw Error('父修订无效');if(r.revisions.some(other=>other!==v&&other.schemeId===v.schemeId&&other.sequence===v.sequence))throw Error('修订序号重复');}
 for(const c of r.confirmations){if(!has(r.revisions,c.revisionId))throw Error('确认目标修订不存在');date(c.confirmedAt);if(r.confirmations.some(other=>other!==c&&other.revisionId===c.revisionId))throw Error('修订确认重复');}
 for(const receipt of r.imports){text(receipt.sourceText);date(receipt.importedAt);strings(receipt.schemeIds);for(const scheme of receipt.schemeIds)if(!has(r.schemes,scheme))throw Error('来源方案不存在');}
 return structuredClone(r);
}
export function freezeDeep<T>(value:T):T{if(value&&typeof value==='object'){for(const child of Object.values(value))freezeDeep(child);Object.freeze(value);}return value;}
export function canonical(value:unknown):string{if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value&&typeof value==='object')return '{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}';return JSON.stringify(value);}
