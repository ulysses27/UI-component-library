import {nativeAdapters} from './nativeMotion.ts';
import {motionCatalog} from './motionCatalog.ts';
import {validateV2,type RepositoryV2} from './modelV2.ts';
import {designEligibility} from './designOperations.ts';
import {m01ProductionSource} from '../motion/m01Production.ts';import {m03ProductionSource} from '../motion/m03Production.ts';import {m06ProductionSource} from '../motion/m06Production.ts';import {m07ProductionSource} from '../motion/m07Production.ts';
import {canonical} from './model.ts';import {drawerCandidates} from './m04.ts';
export const productionSources:Record<string,object>={'project:M01':m01ProductionSource,'project:M03':m03ProductionSource,'project:M06':m06ProductionSource,'project:M07':m07ProductionSource};
export function preferredAssetRevision(data:RepositoryV2,id:string){const schemes=data.schemes.filter(s=>s.owner.kind==='project'&&s.owner.id===id),revisions=data.revisions.filter(r=>schemes.some(s=>s.id===r.schemeId)),source=productionSources[id] as {revisionId?:string}|undefined;if(source?.revisionId&&revisions.some(r=>r.id===source.revisionId))return source.revisionId;if(id==='project:M04'){const candidate=canonical(drawerCandidates()[1].parameters),r=revisions.find(r=>r.sequence===1&&canonical(r.parameters)===candidate);if(r)return r.id;}return schemes[0]?.headRevisionId??'';}
export type Asset={id:string,name:string,areas:string[],category:string,trigger:string,implementation:string,parameters:string,reuse:string,status:string,adaptation:string,preview:string,limitations:string,issues:string[],sources:{path:string,anchor:string}[],production?:{file:string,label:string}};
const common=['个人工作台','AI控制台'];
// 按用户可识别的触发/效果分组，重复使用不重复计数；静态样式和业务定时器不算动效。
const facts:[string,string,string,string,string,string,string,string,string?][]=[
 ['M01','侧边栏','选择导航','Framer Motion layoutId','470ms、bounce=0；生产静态配置','所有导航','src/motion/SidebarSelection.tsx','SidebarSelection','src/motion/m01Production.ts'],
 ['M02','侧边栏','折叠/展开','Framer Motion width/layout','240↔64px；正式552ms；历史候选460ms','桌面侧栏','src/sidebar/Sidebar.tsx','animate={{width',''],
 ['M03','侧边栏','折叠/展开/悬停/焦点','Framer Motion＋Tooltip事件','标签X -8↔0；480ms；展开延迟80ms；Tooltip260ms后出现','桌面导航项','src/sidebar/SidebarItem.tsx','SidebarItem','src/motion/m03Production.ts'],
 ['M04','抽屉','手机导航打开/关闭','生产Framer Motion；候选JS采样','生产500ms左侧；右侧候选B主体260/200ms，遮罩180/220ms','手机导航','src/sidebar/Sidebar.tsx','mobile&&!drawer',''],
 ['M05','导航','切换个人/AI空间','CSS transform','480ms；translateX百分比依赖容器，不猜测像素','顶部空间切换','src/components/SpaceNavigation.tsx','space-switch-indicator',''],
 ['M06','页面过渡','页面导航','共享G2D采样＋PageSurface','340ms；Y10→0；透明0→1；无回弹','所有业务页面','src/motion/usePageMotion.ts','usePageMotion','src/motion/m06Production.ts'],
 ['M07','弹窗','打开/关闭详情','M07组合采样＋DialogSurface','R2主体440/260ms；遮罩300/280ms；四组内容260ms/延迟60/间隔22','普通详情','src/components/M07Surface.tsx','M07Surface','src/motion/m07Production.ts'],
 ['M08','按钮形变','添加类按钮打开/关闭','Framer Motion几何形变','540ms；按钮实测矩形→面板；圆角24；内容280/140ms','添加表单','src/components/DialogSurface.tsx','morph-surface',''],
 ['M09','点击反馈','保存开始/结束','CSS尺寸＋旋转＋SVG描边','宽150→44px；save420ms；旋转900ms循环；描边30→0','保存按钮','src/style.css','save-button',''],
 ['M10','拖拽','长按卡片并移动','useSpring＋Framer Motion','跟随刚度520/阻尼42/质量0.7；抬高scale1.02','AI控制台模块','src/layout/GridCanvas.tsx','useSpring',''],
 ['M11','拖拽','卡片经过/重排','Framer Motion layout position','shift320ms；实测网格位置','AI控制台模块','src/layout/GridCanvas.tsx','layoutEnabled',''],
 ['M12','拖拽','开始拖动/目标经过','Framer Motion opacity','其他0.55；目标0.25；占位0.6；ghost240ms','模块网格','src/layout/GridCanvas.tsx','bento-ghost',''],
 ['M13','拖拽','松手/无效落点','JS归位＋Framer Motion拒绝反馈','settle360ms；reject280ms；X[0,-6,4,0]','模块网格','src/layout/dnd/useBentoDrag.ts','settling',''],
 ['M14','滚动','卡片靠近窗口边缘','requestAnimationFrame滚动','边缘80px；最高12px/帧；速度依指针位置','网格容器','src/layout/dnd/useBentoDrag.ts','edgeScrollSpeed',''],
 ['M15','拖拽','个人首页排序','原生拖放＋layout position','shift320ms；原生拖放影像由浏览器管理','首页模块','src/App.tsx','onDragStartCapture',''],
 ['M16','点击反馈','悬停/按下/聚焦','CSS transition','press200ms；hover280ms；按下Y1px/scale.985；卡片悬停Y-2px','全局控件，也用于设计台','src/visual.css','button:active',''],
 ['M17','浮层','打开菜单/悬停内容','CSS keyframes gentle-menu','300ms；Y7→0；透明0→1','模块菜单与内容peek','src/visual.css','@keyframes gentle-menu',''],
 ['M18','消息反馈','消息出现/投放托盘出现','CSS keyframes gentle-toast/gentle-dock','消息380ms Y14；托盘420ms Y12；托盘X固定-50%','消息及多AI投放','src/visual.css','@keyframes gentle-toast',''],
 ['M19','主题反馈','切换主题/勾选','CSS颜色与伪元素transition','背景420ms；颜色280ms；对勾透明/scale .7→1','设置与复选框','src/visual.css','input[type=checkbox]::after',''],
 ['M20','待机','球体闲置','CSS循环keyframes','呼吸4s；眨眼6s；具体形变见源码，不转换为单次方案','个人与AI陪伴球','src/style.css','@keyframes breathe',''],
 ['M21','三维','切换记忆树/球/宇宙','Three.js坐标插值','850ms；三次缓入缓出；三维坐标由图数据生成','记忆空间三投影','src/memory/MemoryScene.ts','(now-this.start)/850',''],
 ['M22','三维','旋转/缩放/复位','OrbitControls＋JS lerp','dt<=.05；复位指数因子6；autoRotateSpeed .2','记忆空间相机','src/memory/MemoryScene.ts','controls.update',''],
 ['M23','浮层','打开记忆显示选项','CSS keyframes memory-menu-in','300ms；Y6→0；scale.98→1；透明0→1','记忆空间显示菜单','src/memory/memory.css','@keyframes memory-menu-in',''],
 ['M24','控件反馈','选择曲线卡片/拖动控制点','CSS transition＋指针控制SVG','250ms ease-in-out；背景/边框/阴影；控制点X0～1/Y-2～2','所有G2D曲线卡片','src/motion-lab/editorUX2.css','transition:background .25s',''],
 ['M26','二维预览','播放/暂停/逐帧/交错','G2D compile2D＋观察时钟','位移、缩放、旋转、透明度、延迟、缓动/弹簧；默认值来自default2D，不对应生产控件','外部参考与二维实验','src/motion-lab/Motion2DPreview.tsx','g2d-proxy',''],
 ['M25','抽屉','M03体验中的手机导航开关','CSS transform','500ms；240px固定外壳；非生产抽屉','M03候选体验','src/motion-lab/m03.css','.m03-live-sidebar.m03-drawer','']
];
const integrated=new Set(['M01','M03','M06','M07']),limited=new Set(['M14','M15','M21','M22']);
const adapterLimits:Record<string,string>={
 M01:'固定几何与0→1000投影观察器，不覆盖生产布局测量、交叉淡化或速度继承。',
 M02:'现有G2D不控制width或布局；需240/64px真实侧栏尺寸适配器，保留折叠状态与焦点。',
 M03:'编辑器只保存标签参数；Tooltip仍是原生产行为，候选提示外壳的退出设置不属于标签合同。',
 M05:'选中块使用百分比与实际容器宽度；需空间切换适配器，不把百分比猜成固定像素。',
 M06:'真实层复用PageSurface与隔离内容；完整业务页面、路由中断仍需生产验证。',
 M07:'真实层复用DialogSurface；不新增生产拖拽、尺寸交互，完整焦点与业务需生产验证。',
 M08:'依赖实际触发按钮矩形、多阶段内容与返回目标；需几何形变适配器，单一G2D不足以验证。',
 M09:'包括异步保存状态、宽度圆角、无限旋转、SVG描边；需状态组合适配器，不能用有限位移冒充。',
 M10:'跟随鼠标并使用真实拖拽网格；需隔离指针交互和真实坐标的适配器。',
 M11:'位置由碰撞检测和动态网格决定；需网格重排适配器，不能从固定终点推断。',
 M12:'透明度依赖拿起、目标和占位三类状态；需保留三者关系的网格交互适配器。',
 M13:'落位与拒绝由有效落点、起点和键盘拖拽决定；需交互状态适配器，不能只播放拒绝位移。',
 M16:'包含控件颜色、阴影、按下和焦点伪状态；G2D只有部分视觉属性，需控件状态适配器。',
 M17:'G2D能表达Y7px与透明度，但尚无菜单/悬停触发、退出和定位的隔离适配器。',
 M18:'消息与投放托盘使用不同位移、居中定位和生命周期；需分别适配触发、关闭和多AI状态。',
 M19:'主题CSS变量、复选框伪元素与颜色过渡不在现有G2D合同内；需主题/勾选状态适配器。',
 M20:'4秒呼吸与6秒眨眼是独立循环；现有编辑器是有限播放，需循环与眼睛时序适配器。',
 M23:'现有二维参数可表达进入，但尚未适配记忆菜单的定位、选中与退出，不包装为真实预览。',
 M24:'曲线卡片颜色过渡与SVG指针坐标反馈不是曲线所控制的动画；需编辑器控件适配，不能混用。',
 M25:'只在M03体验中使用左侧CSS外壳；M04/v1限定右侧，不能偷换契约；需保留原外壳的独立适配。'
};
export const assetInventory:Asset[]=facts.map(([id,category,trigger,implementation,parameters,reuse,path,anchor,prod])=>{
 const old=motionCatalog.find(p=>p.id==='project:'+id),areas=id==='M24'||id==='M25'||id==='M26'?['动效设计台']:['M21','M22','M23','M15'].includes(id)?['个人工作台']:['M10','M11','M12','M13','M14'].includes(id)?['AI控制台']:common;
 const independentAreas=[...areas];if(['M01','M03','M04','M06','M07','M16'].includes(id))independentAreas.push('动效设计台');
 const native=nativeAdapters.find(a=>a.id===id),supported=integrated.has(id)||id==='M04'||id==='M26',nativeLimit=adapterLimits[id]||old?.catalog?.limitations;
 return {id:'project:'+id,name:old?.name??({'M23':'记忆显示选项浮层','M24':'设计台曲线选择反馈','M25':'设计台M03手机外壳切换','M26':'设计台二维参考图形'}[id]!),areas:independentAreas,category,trigger,implementation,parameters,reuse,status:integrated.has(id)?'已正式集成':native?'候选中':id==='M04'?'候选中':id==='M26'?'设计台原生':'未接入',adaptation:supported||native?'可调参':limited.has(id)?'暂不可适配':'需适配器',preview:native?'基础属性观察＋隔离交互模拟；无生产组件预览':id==='M04'?'交互模拟＋真实导航子组件；非完整生产抽屉':id==='M26'?'基础图形与简化组件模拟；无生产组件':supported?'具有真实组件/容器预览；完整页面仍另验收':'暂不可预览',limitations:native?native.limit:id==='M04'?'用户选择B迅捷响应；保留R1。右侧外壳与高度为模拟；生产仍是原左侧抽屉。':id==='M26'?'仅二维实验图形，真实组件层不可用。':supported?(nativeLimit||'设计台实验不改变生产；真实预览限制见设计页面。'):limited.has(id)?(nativeLimit||'依赖真实容器或Three.js，不用二维图形冒充。'):(nativeLimit||'已有原生实现，但没有与该行为对应的完整参数编辑和预览适配器。'),issues:id==='M04'?['等待用户设备复测：用户报告预览约30多FPS；本机基线未复现，不能认定问题已解决']:[],sources:[{path,anchor},...(supported&&id!=='M26'?[{path:'src/motion-lab/'+(id==='M01'?'Preview.tsx':id==='M03'||id==='M06'?'Motion2DPreview.tsx':id==='M04'?'M04Preview.tsx':'M07Preview.tsx'),anchor:id==='M01'?'Preview':id==='M03'||id==='M06'?'Motion2DPreview':id==='M04'?'M04Preview':'M07Preview'}]:[])],...(prod?{production:{file:prod,label:id==='M01'?'当前生产470ms无回弹（后续批准替代慢R4）':id==='M03'?'A R1 轻柔跟随；Tooltip原行为':id==='M06'?'最终340ms修订': 'R2 精修'}}:{})};
});
export function registerAssets(input:RepositoryV2){const d=validateV2(input);for(const a of assetInventory)if(!d.projects.some(p=>p.id===a.id))d.projects.push({id:a.id,name:a.name,component:a.sources[0].path,module:a.areas.join(' / '),definitionId:null,referenceIds:[],catalog:{types:[a.category],components:[a.category],tags:[a.trigger],coverage:a.production?'已集成':a.adaptation==='暂不可适配'?'受限':'待集成',limitations:a.limitations,sourceFiles:a.sources.map(f=>f.path)}});return validateV2(d);}
export function assetViews(data:RepositoryV2){return assetInventory.map(a=>{const p=data.projects.find(p=>p.id===a.id),eligibility=p?designEligibility(data,{kind:'project',id:p.id}):null;return {...a,name:p?.name??a.name,registered:!!p,editable:!!eligibility?.supported,reason:eligibility?.reason??'尚未登记或绑定设计规则',schemes:data.schemes.filter(s=>s.owner.kind==='project'&&s.owner.id===a.id)};}).concat(data.projects.filter(p=>!assetInventory.some(a=>a.id===p.id)).map(p=>({id:p.id,name:p.name,areas:[p.module],category:'自定义',trigger:'未登记',implementation:'见记录',parameters:'以已绑定规则为准',reuse:'未登记',status:'需核对',adaptation:designEligibility(data,{kind:'project',id:p.id}).supported?'可调参':'需适配器',preview:'见设计页面',limitations:p.catalog?.limitations||'未纳入源码盘点',issues:[],sources:[{path:p.component,anchor:''}],registered:true,editable:designEligibility(data,{kind:'project',id:p.id}).supported,reason:designEligibility(data,{kind:'project',id:p.id}).reason,schemes:data.schemes.filter(s=>s.owner.kind==='project'&&s.owner.id===p.id)})));}
export type AssetQuery={area?:string,status?:string,capability?:string,category?:string,query?:string};
export function filterAssets<T extends Asset>(rows:T[],q:AssetQuery){return rows.filter(a=>(!q.area||a.areas.includes(q.area))&&(!q.status||a.status===q.status)&&(!q.capability||a.adaptation===q.capability)&&(!q.category||a.category===q.category)&&(!q.query||JSON.stringify(a).toLowerCase().includes(q.query.trim().toLowerCase())));}
