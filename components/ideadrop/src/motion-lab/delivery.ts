import {canonical} from './model.ts';
import {validateV2,type RepositoryV2} from './modelV2.ts';
import {compatibleDefinitions,validateForDefinition} from './contracts.ts';
import {validateSource,type SourceSnapshot} from './sourceSnapshot.ts';
import {renderDelivery,verifyDelivery,type Compatibility,type DeliveryRecord} from './deliveryFormat.ts';
export {verifyDelivery,readParameterFile} from './deliveryFormat.ts';
export function inspectDelivery(data:RepositoryV2,confirmationId:string,targetId:string,captured:SourceSnapshot,current:SourceSnapshot):Compatibility{
 validateV2(data);validateSource(captured);validateSource(current);
 const checks:Compatibility['checks']=[],add=(name:string,ok:boolean,detail:string,conditional=false)=>checks.push({name,result:!ok?'不通过':conditional?'有条件通过':'通过',detail});
 const confirmation=data.confirmations.find(c=>c.id===confirmationId),revision=data.revisions.find(r=>r.id===confirmation?.revisionId),scheme=data.schemes.find(s=>s.id===revision?.schemeId),definition=data.definitions.find(d=>d.id===scheme?.definitionId),target=data.projects.find(p=>p.id===targetId),targetDefinition=data.definitions.find(d=>d.id===target?.definitionId);
 add('确认来源',!!confirmation&&!!revision&&!!scheme,'必须是明确确认的已保存修订；不使用当前实验。');
 add('目标关联',!!scheme&&!!target&&(scheme.owner.kind==='project'?scheme.owner.id===target.id:target.referenceIds.includes(scheme.owner.id)),'项目方案仅投递自身；参考方案须与目标显式关联。');
 add('合同与版本',!!definition&&!!targetDefinition&&compatibleDefinitions(definition,targetDefinition),'合同类型、版本和适配器必须相同；不猜测参数转换。');
 const page=definition?.motionKind==='G2D'&&definition.adapter==='page-content-v1'&&targetId==='project:M06';let file='',anchor='';if(definition?.motionKind==='M01'&&targetId==='project:M01'){file='src/motion/SidebarSelection.tsx';anchor='SidebarSelection';}else if(definition?.motionKind==='G2D'&&definition.adapter==='sidebar-label-v1'&&targetId==='project:M03'){file='src/sidebar/SidebarItem.tsx';anchor='sidebar-label';}else if(page){file='src/App.tsx';anchor='page-content';}else if(definition?.motionKind==='M07'&&targetId==='project:M07'){file='src/components/DialogSurface.tsx';anchor='DialogSurface';}
 add('真实适配器',!!file,page?'M06仅接入页面内容容器，保留导航状态、存储、焦点及连续切换保护；退出反向至保存起点。':definition?.motionKind==='M07'?'M07仅接入App普通详情入口；不处理形变弹窗、拖拽或手动缩放。':'仅 M01 选中块与 G2D 侧栏文字有已检查的生产目标；box-v1 无生产组件，不得正式交付。');
 const targetFiles=page?['src/App.tsx','src/components/PageSurface.tsx','src/motion/usePageMotion.ts','src/motion/pageMotion.ts','src/motion-lab/motion2DEngine.ts','src/motion/useMotionPreference.ts']:definition?.motionKind==='M07'?['src/components/DialogSurface.tsx','src/components/M07Surface.tsx','src/components/m07.css','src/App.tsx','src/motion-lab/m07.ts','src/motion-lab/motion2DEngine.ts','src/motion-lab/motion2D.ts']:file?[...new Set([file,'src/sidebar/SidebarItem.tsx','src/sidebar/Sidebar.tsx','src/motion/sidebarSpring.ts','src/motion.tokens.ts','src/modular.css'])]:[];
 const facts=targetFiles.map(path=>current.files.find(f=>f.path===path));
 add('目标组件和入口',!!file&&target?.component===file&&facts.every(f=>f?.exists)&&!!current.files.find(f=>f.path===file)?.anchors.some(a=>a===anchor||(page&&a==='PageSurface')),'目录目标必须与固定源码组件路径相符；检查文件和目标锚点存在，不接受任意用户输入路径。');
 add('源码快照',captured.head===current.head&&captured.digest===current.digest,'HEAD 与固定清单全部文件哈希必须一致；不一致即快照过期。');
 add('必要依赖',['react','framer-motion'].every(name=>!!current.dependencies.find(d=>d.name===name)?.installed),'核实已安装 React 和 Framer Motion；不自动安装。');
 if(definition&&revision){try{validateForDefinition(definition,revision.parameters);add('参数完整性',true,'对应合同严格校验全部字段及范围，原样保留单位。');}catch(e){add('参数完整性',false,String(e));}}
 if(file){const native=facts.some(f=>f?.nativeAnimation);add('既有动画冲突',true,native?'源码存在动画/transition，必须人工适配并防止重复驱动。':'固定目标源码未发现原生动画标记；仍需实际项目测试。',native);}
 if(definition?.motionKind==='M01')add('M01 运动机制',true,'固定几何/投影观察与原生 layoutId 实际测量、中断速度不同；必须人工确认映射，不承诺直接等效。',true);
 const status=checks.some(c=>c.result==='不通过')?'不通过':checks.some(c=>c.result==='有条件通过')?'有条件通过':'通过';
 return {status,checks,targetFiles,limits:['静态检查不能证明运行时交互和性能','未执行生产集成或 Electron 验收','顶部导航、抽屉、响应式、快速切换与减少动态需在目标环境实测','预览倍率只是观察设置，禁止当生产参数']};
}
export function buildDelivery(data:RepositoryV2,confirmationId:string,targetId:string,captured:SourceSnapshot,current:SourceSnapshot):DeliveryRecord{
 const compatibility=inspectDelivery(data,confirmationId,targetId,captured,current);if(compatibility.status==='不通过')throw Error('不能交付：'+compatibility.checks.filter(c=>c.result==='不通过').map(c=>c.name+'（'+c.detail+'）').join('；'));
 const confirmation=data.confirmations.find(c=>c.id===confirmationId)!,revision=data.revisions.find(r=>r.id===confirmation.revisionId)!,scheme=data.schemes.find(s=>s.id===revision.schemeId)!,definition=data.definitions.find(d=>d.id===scheme.definitionId)!,target=data.projects.find(p=>p.id===targetId)!,owner=(scheme.owner.kind==='project'?data.projects:data.references).find(o=>o.id===scheme.owner.id)!;
 return renderDelivery({formatVersion:1,templateVersion:1,deliveryId:'delivery:'+crypto.randomUUID(),projectId:current.projectId,motionId:owner.id,motionName:owner.name,schemeId:scheme.id,schemeName:scheme.name,revisionId:revision.id,revisionSequence:revision.sequence,confirmationId:confirmation.id,confirmedAt:confirmation.confirmedAt,owner:structuredClone(scheme.owner),targetMotionId:target.id,targetName:target.name,targetComponent:target.component,definition:structuredClone(definition),parameters:structuredClone(revision.parameters),previewRate:revision.previewRate,sourceSnapshot:structuredClone(current),compatibility,generatedAt:new Date().toISOString()});
}
export function assertDeliveryRelations(data:RepositoryV2,record:DeliveryRecord){
 verifyDelivery(record);const p=record.payload,s=data.schemes.find(s=>s.id===p.schemeId),r=data.revisions.find(r=>r.id===p.revisionId),c=data.confirmations.find(c=>c.id===p.confirmationId),d=data.definitions.find(d=>d.id===s?.definitionId);
 if(!s||!r||!c||c.revisionId!==r.id||r.schemeId!==s.id||canonical(p.owner)!==canonical(s.owner)||canonical(p.parameters)!==canonical(r.parameters)||canonical(p.definition)!==canonical(d)||p.previewRate!==r.previewRate||p.revisionSequence!==r.sequence||p.confirmedAt!==c.confirmedAt||!data.projects.some(t=>t.id===p.targetMotionId))throw Error('交付与不可变确认快照关系不一致');
}
export function appendDelivery(data:RepositoryV2,record:DeliveryRecord):RepositoryV2{const next=validateV2(data);assertDeliveryRelations(next,record);const p=record.payload,expected=inspectDelivery(next,p.confirmationId,p.targetMotionId,p.sourceSnapshot,p.sourceSnapshot);if(canonical(expected)!==canonical(p.compatibility))throw Error('交付报告与当前目标关系不一致，请重新检查');if(next.deliveries?.some(d=>d.id===record.id))throw Error('交付记录重复，不允许覆盖');next.deliveries=[...(next.deliveries??[]),structuredClone(record)];return validateV2(next);}
