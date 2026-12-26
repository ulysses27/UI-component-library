import {sidebarSpring,validateSidebarSpring,type SidebarSpring} from '../motion/sidebarSpring.ts';
export type MotionConfig=({mode:'physics'}&SidebarSpring)|{mode:'duration',durationMs:number,bounce:number};
export type Plan={id:string,name:string,projectVersion:string,schemaVersion:1,motionId:'M01',contractVersion:2,motion:MotionConfig,previewRate:number,createdAt:string,updatedAt:string,status:'experimental'|'confirmed'};
export const storageKey='ideadrop.motionLab.M01.plans.v1';
export const rates=[.1,.25,.5,.75,1,1.25,1.5,2,2.5];
export const defaultMotion=():MotionConfig=>({mode:'physics',stiffness:sidebarSpring.stiffness,damping:sidebarSpring.damping,restDelta:sidebarSpring.restDelta});
function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('配置必须是对象');return value as Record<string,unknown>;}
function keys(value:Record<string,unknown>,expected:string[]){if(Object.keys(value).length!==expected.length||Object.keys(value).some(k=>!expected.includes(k)))throw Error('配置有未知或缺失字段');}
function number(value:unknown,min:number,max:number,name:string){if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw Error(name+'超出有效范围');}
export function validateMotion(input:unknown):MotionConfig{
 const m=object(input);
 if(m.mode==='physics'){keys(m,['mode','stiffness','damping','restDelta']);validateSidebarSpring(m as unknown as SidebarSpring);}
 else if(m.mode==='duration'){keys(m,['mode','durationMs','bounce']);number(m.durationMs,100,5000,'时长');number(m.bounce,0,.6,'回弹');}
 else throw Error('不支持的动画模式');
 return {...m} as MotionConfig;
}
export function validatePlan(input:unknown):Plan{
 const p=object(input);keys(p,['id','name','projectVersion','schemaVersion','motionId','contractVersion','motion','previewRate','createdAt','updatedAt','status']);
 if(p.schemaVersion!==1||p.contractVersion!==2)throw Error('参数格式或动效契约版本不兼容');
 if(p.motionId!=='M01')throw Error('未知动效ID，仅支持M01');
 if(p.projectVersion!=='0.6.0')throw Error('项目版本不兼容，请交给Codex检查');
 if(typeof p.id!=='string'||!p.id||p.id.length>100)throw Error('方案ID无效');
 if(typeof p.name!=='string'||!p.name.trim()||p.name.length>80)throw Error('方案名称需为1–80个字符');
 if(!rates.includes(p.previewRate as number))throw Error('预览倍率无效');
 if(p.status!=='experimental'&&p.status!=='confirmed')throw Error('整合状态不能通过导入授予；需Codex实际整合验收');
 for(const key of ['createdAt','updatedAt'])if(typeof p[key]!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(p[key] as string)||!Number.isFinite(Date.parse(p[key] as string)))throw Error('方案时间无效');
 return {...p,motion:validateMotion(p.motion)} as Plan;
}
export function makePlan(name:string,motion:MotionConfig,previewRate:number,status:Plan['status']):Plan{
 const now=new Date().toISOString();return validatePlan({id:crypto.randomUUID(),name:name.trim(),projectVersion:'0.6.0',schemaVersion:1,motionId:'M01',contractVersion:2,motion,previewRate,createdAt:now,updatedAt:now,status});
}
export function parseImport(text:string):Plan[]{
 if(text.length>1_000_000)throw Error('方案文件不能超过1MB');
 let raw:unknown;try{raw=JSON.parse(text);}catch{throw Error('JSON格式错误');}
 const plans=(Array.isArray(raw)?raw:[raw]).map(validatePlan);
 if(!plans.length||plans.length>100)throw Error('每次需导入1–100个方案');
 if(new Set(plans.map(p=>p.id)).size!==plans.length)throw Error('方案ID重复');return plans;
}
