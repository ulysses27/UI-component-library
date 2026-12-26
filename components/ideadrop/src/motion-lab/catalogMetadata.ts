import {exact} from './model.ts';
export const coverages=['已集成','部分集成','待集成','受限'] as const;
export const adoptions=['未评估','待采纳','已采纳','不采纳'] as const;
export type ProjectCatalog={types:string[],components:string[],tags:string[],coverage:typeof coverages[number],limitations:string,sourceFiles:string[]};
export type ReferenceDetails={sourceName:string,url:string,description:string,analysis:string,adoption:typeof adoptions[number],types:string[],components:string[],module:string,tags:string[]};
function text(v:unknown){if(typeof v!=='string'||v.length>100000)throw Error('目录文本无效或过长');}
function strings(v:unknown){if(!Array.isArray(v)||v.length>100||new Set(v).size!==v.length||v.some(s=>typeof s!=='string'||!s.trim()||s.length>200))throw Error('分类或标签列表无效');}
export function validateCatalog(input:unknown){const c=exact(input,['types','components','tags','coverage','limitations','sourceFiles']);for(const key of ['types','components','tags','sourceFiles'])strings(c[key]);text(c.limitations);if(!coverages.includes(c.coverage as never))throw Error('接入覆盖状态无效');if(['受限','部分集成'].includes(c.coverage as string)&&!(c.limitations as string).trim())throw Error('受限或部分集成必须说明原因');}
export function validateDetails(input:unknown){const d=exact(input,['sourceName','url','description','analysis','adoption','types','components','module','tags']);for(const k of ['sourceName','url','description','analysis','module'])text(d[k]);for(const k of ['types','components','tags'])strings(d[k]);if(!adoptions.includes(d.adoption as never))throw Error('采纳状态无效，采纳不代表正式集成');if(d.url){try{if(!['http:','https:'].includes(new URL(d.url as string).protocol))throw Error();}catch{throw Error('来源链接只支持有效http/https网址');}}}
export const emptyDetails=():ReferenceDetails=>({sourceName:'',url:'',description:'',analysis:'',adoption:'未评估',types:[],components:[],module:'未指定',tags:[]});
