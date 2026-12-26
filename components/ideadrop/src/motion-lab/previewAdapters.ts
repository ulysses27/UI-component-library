import type {Adapter2D} from './contracts.ts';
export const adapters2D:Record<Adapter2D,{name:string,real:boolean,component:string,limits:string,supported:string[]}>= {
 'page-content-v1':{name:'M06 页面内容',real:true,component:'src/components/PageSurface.tsx',limits:'真实层使用生产PageSurface容器与隔离内容；完整业务页另测。进入按保存的from→to，退出按当前画面→from，使用同一计算方式、时长和延迟。终点固定原布局，单页无交错；中断保留位置，不继承物理速度。',supported:['位移','缩放','旋转','透明度','缓动/弹簧','延迟','起点圆角/模糊/阴影']},
 'box-v1':{name:'通用二维图形',real:false,component:'几何代理 / 简化卡片',limits:'没有对应的生产组件；真实组件层不可用，不以模拟卡片冒充真实实现。',supported:['位移','缩放','旋转','透明度','缓动/弹簧','延迟','圆角','模糊','阴影','最多6项交错']},
 'sidebar-label-v1':{name:'M03 侧栏标签',real:true,component:'src/sidebar/SidebarItem.tsx 的 .sidebar-label',limits:'仅标签进入/退出的二维属性，240px固定侧栏、40px行高；不验证完整折叠/提示/业务布局。不支持连续中断速度继承，重播从所选快照开始。',supported:['标签X/Y','标签缩放/旋转/透明度','缓动/弹簧','延迟','标签圆角/模糊/阴影','最多6项标签交错']}
};
