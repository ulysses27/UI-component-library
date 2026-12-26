import type {ProjectMotion} from './modelV2.ts';
// 经源码核对的真实效果分组，不是可调能力承诺；仅用户点击登记时写入仓库。
const rows:[string,string,string,string[],string[],string[],string,string][]=[
 ['M01','侧栏选中块滑动','侧栏导航',['位移','弹簧'],['侧边栏'],['切换','选中'],'src/motion/SidebarSelection.tsx','仅固定几何观察器；不代表完整页面与连续中断'],
 ['M02','侧栏展开与收起','侧栏导航',['尺寸','位移'],['侧边栏'],['展开','收起'],'src/sidebar/Sidebar.tsx',''],
 ['M03','侧栏标签与提示','侧栏导航',['位移','透明度'],['侧边栏'],['交互反馈'],'src/sidebar/SidebarItem.tsx',''],
 ['M04','手机导航抽屉','侧栏导航',['位移'],['侧边栏'],['展开','收起'],'src/sidebar/Sidebar.tsx',''],
 ['M05','顶部空间选中滑块','全局导航',['位移'],['导航'],['切换','选中'],'src/components/SpaceNavigation.tsx',''],
 ['M06','页面进入与退出','页面导航',['位移','透明度'],['页面'],['切换'],'src/App.tsx',''],
 ['M07','详情弹窗进入与关闭','全局交互',['位移','缩放','透明度'],['对话框'],['展开','收起'],'src/components/DialogSurface.tsx',''],
 ['M08','添加按钮形变为面板','全局交互',['位移','尺寸','圆角'],['按钮','对话框'],['展开','收起'],'src/components/DialogSurface.tsx','多阶段组合与实际按钮几何，未接入通用调节'],
 ['M09','保存加载与成功反馈','内容编辑',['尺寸','旋转','透明度'],['按钮'],['交互反馈'],'src/App.tsx',''],
 ['M10','模块拿起与跟随','AI控制台',['位移','缩放','弹簧'],['卡片'],['拖动'],'src/layout/GridCanvas.tsx',''],
 ['M11','模块让位重排','AI控制台',['位移'],['卡片'],['拖动'],'src/layout/GridCanvas.tsx',''],
 ['M12','模块占位与淡化','AI控制台',['透明度'],['卡片'],['拖动','强调'],'src/layout/GridCanvas.tsx',''],
 ['M13','落位与无效归位','AI控制台',['位移','弹簧'],['卡片'],['拖动','交互反馈'],'src/layout/dnd/useBentoDrag.ts',''],
 ['M14','边缘自动滚动','AI控制台',['滚动'],['容器'],['拖动'],'src/layout/dnd/useBentoDrag.ts','交互滚动需实际容器，不能当普通位移动画'],
 ['M15','个人首页模块排序','首页',['位移'],['卡片'],['拖动'],'src/App.tsx','原生拖放影像控制受限，保留现有实现'],
 ['M16','点击悬停与焦点反馈','全局交互',['缩放','位移','颜色'],['按钮','卡片','输入框'],['交互反馈'],'src/visual.css',''],
 ['M17','菜单与悬停预览','全局交互',['位移','缩放','透明度'],['菜单','卡片'],['展开'],'src/visual.css',''],
 ['M18','消息提示与投放托盘','全局交互',['位移','透明度'],['面板'],['展开','交互反馈'],'src/visual.css',''],
 ['M19','勾选与主题过渡','设置',['颜色','透明度','缩放'],['复选框','页面'],['切换'],'src/visual.css',''],
 ['M20','陪伴球呼吸与眨眼','陪伴球',['缩放','透明度'],['球体'],['待机'],'src/style.css',''],
 ['M21','记忆空间布局变换','记忆空间',['3D','位移'],['记忆场景'],['切换'],'src/memory/MemoryScene.ts','Three.js三维坐标插值，不属于通用2D调节'],
 ['M22','记忆空间相机运动','记忆空间',['3D','旋转'],['记忆场景'],['交互反馈'],'src/memory/MemoryScene.ts','OrbitControls相机交互，保留原生实现']
];
export const motionCatalog:ProjectMotion[]=rows.map(([id,name,module,types,components,tags,path,limitations])=>({id:'project:'+id,name,component:path,module,definitionId:id==='M01'?'definition:M01-v2':null,referenceIds:[],catalog:{types,components,tags,coverage:id==='M01'?'部分集成':['M14','M15','M21','M22'].includes(id)?'受限':'待集成',limitations,sourceFiles:[path]}}));
export function previewSupport(id:string){return id==='project:M01'?'三层预览（固定几何观察器）':'未接入预览适配器';}
