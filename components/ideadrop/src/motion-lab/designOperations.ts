import {validateNative,nativeAdapter} from './nativeMotion.ts';
import {validateM04} from './m04.ts';
import {validateM07} from './m07.ts';
import {validateV2,resolveOwner,type RepositoryV2,type MotionOwner} from './modelV2.ts';
import {createScheme} from './schemeOperations.ts';
import {validateMotion} from './plans.ts';
import {compatibleDefinitions,type Adapter2D,type DesignParameters} from './contracts.ts';
import {validate2D} from './motion2D.ts';

export function designEligibility(data:RepositoryV2,owner:MotionOwner){
 const row=resolveOwner(data,owner),definitionId='defaultDefinitionId'in row?row.defaultDefinitionId:row.definitionId;
 const definition=data.definitions.find(d=>d.id===definitionId);
 if(definition?.motionKind==='NATIVE')return {supported:true,definitionId:definition.id,reason:'隔离交互模拟 · '+nativeAdapter(definition.adapter).limit};
 if(definition?.motionKind==='M04')return {supported:true,definitionId:definition.id,reason:'M04右侧抽屉候选模拟；不修改生产抽屉，不生成正式交付'};
 if(definition?.motionKind==='M07')return {supported:true,definitionId:definition.id,reason:'M07弹窗独立设计：进入、退出、遮罩与四组内容；无拖拽或手动缩放'};
 if(definition?.motionKind==='G2D')return {supported:true,definitionId:definition.id,reason:'通用二维编辑器 G2D/v1 · '+definition.adapter+'；不代表完整业务场景'};
 if(definition?.motionKind==='M01'&&definition.contractVersion===2)return {supported:true,definitionId:definition.id,reason:'M01-v2 侧栏选中块编辑器；不代表完整业务场景'};
 const existing=data.schemes.some(s=>s.owner.kind===owner.kind&&s.owner.id===owner.id&&data.definitions.some(d=>d.id===s.definitionId&&((d.motionKind==='M01'&&d.contractVersion===2)||d.motionKind==='G2D'||d.motionKind==='M07'||d.motionKind==='M04'||d.motionKind==='NATIVE')));
 return {supported:existing,definitionId:null,reason:existing?'已有方案可继续编辑；未指定默认契约，不能创建新方案':'尚未指定兼容设计契约；可明确选择M01-v2或G2D/v1；尚未指定契约，不支持任意原生或三维效果'};
}
export function assignM01Reference(input:RepositoryV2,referenceId:string){
 const data=validateV2(input),reference=data.references.find(r=>r.id===referenceId);if(!reference)throw Error('参考不存在');
 const definition=data.definitions.find(d=>d.motionKind==='M01'&&d.contractVersion===2);
 if(!definition)data.definitions.push({id:'definition:M01-v2',motionKind:'M01',contractVersion:2});
 reference.defaultDefinitionId=definition?.id??'definition:M01-v2';return validateV2(data);
}
export function createOwnedScheme(data:RepositoryV2,owner:MotionOwner,name:string,parameters:DesignParameters,rate=1){
 const eligible=designEligibility(data,owner);if(!eligible.supported||!eligible.definitionId)throw Error(eligible.reason);
 return createScheme(data,owner,eligible.definitionId,name.trim(),parameters,rate);
}
function parameterIssues(value:unknown){
 if(!value||typeof value!=='object')return ['参数必须是对象；不能自动转换'];
 const m=value as Record<string,unknown>;if(m.kind==='native'){try{validateNative(m);return [];}catch(e){return [String(e)];}}if(m.kind==='drawer'){try{validateM04(m);return [];}catch(e){return [String(e)];}}if(m.kind==='dialog'){try{validateM07(m);return [];}catch(e){return [String(e)];}}if(m.kind==='2d'){try{validate2D(m);return [];}catch(e){return [String(e)+'；不执行猜测转换'];}}const fields=m.mode==='physics'?['mode','stiffness','damping','restDelta']:m.mode==='duration'?['mode','durationMs','bounce']:[];
 if(!fields.length)return ['mode 不兼容：仅支持 physics / duration，不执行模式猜测'];
 const issues=[...Object.keys(m).filter(k=>!fields.includes(k)).map(k=>`${k}：M01-v2 未支持，不能转换或丢弃`),...fields.filter(k=>!Object.hasOwn(m,k)).map(k=>`${k}：缺失，不能自动补值`)];
 try{validateMotion(value);}catch(e){if(!issues.length)issues.push(String(e));}return issues;
}
export function checkReuse(input:RepositoryV2,sourceSchemeId:string,revisionId:string,targetProjectId:string){
 const issues:string[]=[];const raw=input.revisions.find(r=>r.id===revisionId);if(raw)issues.push(...parameterIssues(raw.parameters));
 if(issues.length)return {compatible:false,issues,conversion:'不进行任何自动转换；请人工修正来源或选择兼容契约'};
 try{
  const data=validateV2(input),source=data.schemes.find(s=>s.id===sourceSchemeId),rev=data.revisions.find(r=>r.id===revisionId),target=data.projects.find(p=>p.id===targetProjectId);
  if(!source||source.owner.kind!=='reference')issues.push('来源必须是参考动效自己的方案');
  if(!rev||rev.schemeId!==sourceSchemeId)issues.push('来源修订不存在或不属于所选方案');
  const sourceDefinition=data.definitions.find(d=>d.id===source?.definitionId),targetDefinition=data.definitions.find(d=>d.id===target?.definitionId);
  if(!target||!targetDefinition)issues.push('目标项目未绑定兼容设计契约，不能推断或替换其 definitionId');
  if(sourceDefinition&&targetDefinition&&!compatibleDefinitions(sourceDefinition,targetDefinition))issues.push('来源和目标契约或适配器不同；无自动转换器，需人工处理');
 }catch(e){issues.push(String(e));}
 return {compatible:!issues.length,issues,conversion:issues.length?'不进行自动转换或丢弃；需人工处理':'无需转换：同类型、版本及适配器，完整复制所选修订参数与预览倍率；不复制确认状态'};
}
export function reuseScheme(input:RepositoryV2,sourceSchemeId:string,revisionId:string,targetProjectId:string,name:string){
 const check=checkReuse(input,sourceSchemeId,revisionId,targetProjectId);if(!check.compatible)throw Error(check.issues.join('；'));
 const source=input.schemes.find(s=>s.id===sourceSchemeId)!,revision=input.revisions.find(r=>r.id===revisionId)!,target=input.projects.find(p=>p.id===targetProjectId)!;
 const data=createScheme(input,{kind:'project',id:target.id},target.definitionId!,name.trim(),revision.parameters,revision.previewRate);
 data.schemes[data.schemes.length-1].reuseSource={referenceId:source.owner.id,schemeId:source.id,revisionId:revision.id};return validateV2(data);
}

function ensure2D(data:RepositoryV2,adapter:Adapter2D){const id='definition:G2D-v1:'+adapter;if(!data.definitions.some(d=>d.id===id))data.definitions.push({id,motionKind:'G2D',contractVersion:1,adapter});return id;}
export function assign2DReference(input:RepositoryV2,id:string,adapter:Adapter2D){const data=validateV2(input),r=data.references.find(r=>r.id===id);if(!r)throw Error('参考不存在');r.defaultDefinitionId=ensure2D(data,adapter);return validateV2(data);}
export function connect2DProject(input:RepositoryV2,id:string){const data=validateV2(input),p=data.projects.find(p=>p.id===id);if(!p||id!=='project:M03')throw Error('本轮仅M03侧栏标签具备真实二维适配器；原生限制保留');p.definitionId=ensure2D(data,'sidebar-label-v1');if(p.catalog)p.catalog={...p.catalog,coverage:'部分集成',limitations:'仅SidebarItem标签的二维观察；固定容器，不覆盖折叠提示、完整布局中断或速度继承'};return validateV2(data);}
