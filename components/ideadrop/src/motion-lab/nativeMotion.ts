import {cubicBezier,spring} from 'framer-motion';
import {exact} from './model.ts';

// 独立原生机制合同；每个适配器有自己的严格字段表，不借用二维合同字段。
export type NativeField={key:string,label:string,unit:string,type:'number'|'color',initial:number|string,min:number,max:number,step:number,advanced?:boolean};
export type NativeParameters={kind:'native',adapter:string,values:Record<string,number|string>};
export type NativeAdapter={id:string,family:string,name:string,trigger:string,limit:string,fields:NativeField[]};
const n=(key:string,label:string,initial:number,min:number,max:number,unit='ms',advanced=false,step=1):NativeField=>({key,label,initial,min,max,unit,advanced,step,type:'number'});
const color=(key:string,label:string,initial:string):NativeField=>({key,label,initial,min:0,max:0,unit:'色值',step:1,type:'color',advanced:true});
const duration=(v:number,key='durationMs',label='变化时长')=>n(key,label,v,80,2000);
const move=(v:number)=>n('distance','轻移距离',v,-300,300,'px');
const alpha=(key:string,label:string,v:number)=>n(key,label,v,0,1,'透明度',true,.01);
const a=(id:string,family:string,name:string,trigger:string,fields:NativeField[],limit:string):NativeAdapter=>({id,family,name,trigger,fields,limit});
export const nativeAdapters:NativeAdapter[]=[
 a('M02','layout','侧栏宽度','展开 / 收起',[duration(460),n('collapsedWidth','收起宽度',64,48,120,'px'),n('expandedWidth','展开宽度',240,160,360,'px')],'真实width采样的隔离侧栏；不驱动生产Sidebar、标签或焦点。'),
 a('M05','layout','顶部选中块','切换选中项',[duration(480),n('travelPercent','移动比例',100,0,100,'%',true)],'百分比相对选中块自身宽度；保持两段等宽，不转换成固定像素。'),
 a('M08','morph','按钮展开成面板','展开 / 收回',[duration(540),n('radius','面板圆角',24,0,48,'px'),duration(280,'contentInMs','内容进入'),duration(140,'contentOutMs','内容退出')],'预览根据真实按钮与预览面板实测矩形插值；不操作生产DialogSurface、焦点或原表单。'),
 a('M09','save','保存三态','保存 / 模拟完成',[duration(420),n('idleWidth','文字按钮宽度',150,90,240,'px'),n('busyWidth','加载按钮宽度',44,32,64,'px'),n('spinMs','转一圈用时',900,300,2400),n('loadingMs','模拟等待',1200,500,5000),n('dashLength','对勾描边长度',30,20,50,'SVG单位',true)],'等待为隔离模拟，不执行保存业务；播放到完成，加载阶段保留独立循环。'),
 a('M10','follow','卡片拿起与跟随','拖动卡片',[n('stiffness','跟随弹性力度',520,40,700,'刚度'),n('damping','回弹抑制',42,4,70,'阻尼'),n('mass','跟随惯性',.7,.1,5,'质量',true,.1),n('liftScale','拿起放大',1.02,1,1.12,'倍',false,.005)],'隔离卡片真实指针跟随与弹簧；不含生产网格碰撞检测。时间预览使用固定120px目标。'),
 a('M11','grid','网格让位','移动第一张卡片',[duration(320)],'复用packLayout计算隔离网格的位置；不修改生产布局或触发真实业务。'),
 a('M12','grid','拖拽分层透明度','拿起 / 经过目标',[duration(240),alpha('other','其他卡片',.55),alpha('target','接收目标',.25),alpha('ghost','预留位置',.6)],'分别显示卡片、接收目标与占位；接收状态由隔离交互决定。'),
 a('M13','grid','落位与拒绝归位','有效 / 无效落点',[duration(360,'settleMs','落位时长'),duration(280,'rejectMs','拒绝反馈时长'),n('shakeLeft','拒绝左移',-6,-20,0,'px',true),n('shakeRight','拒绝右移',4,0,20,'px',true)],'隔离展示有效落位及0→左→右→0拒绝序列；不代表生产拖拽状态机验收。'),
 a('M14','edge','边缘自动滚动','指针靠近容器边缘',[n('edge','边缘感应区',80,20,120,'px'),n('maxPerFrame','每帧最高速度',12,1,24,'px/帧',false,.5)],'复用edgeScrollSpeed，只滚预览容器；依刷新率运行，不是可倒放的录制轨迹。'),
 a('M16','feedback','悬停按下与焦点','悬停 / 按下 / 聚焦',[duration(280,'hoverMs','悬停时长'),duration(200,'pressMs','按下时长'),n('pressY','按下位移',1,0,5,'px'),n('pressScale','按下缩小',.985,.9,1,'倍',false,.001),n('hoverY','卡片悬停位移',-2,-8,0,'px'),color('baseColor','默认底色','#ffffff'),color('hoverColor','悬停底色','#f3f3f3')],'隔离控件的颜色、位移、缩放与焦点边框；不替换全局CSS伪状态。'),
 a('M17','overlay','菜单与悬停内容','打开 / 关闭',[duration(300),move(7)],'按gentle-menu原进入曲线采样；原CSS没有独立退出动画，关闭即时隐藏。'),
 a('M18','overlay','消息与投放托盘','消息 / 托盘',[duration(380,'toastMs','消息进入'),duration(420,'dockMs','托盘进入'),n('toastY','消息位移',14,0,60,'px'),n('dockY','托盘位移',12,0,60,'px')],'两种效果分别保留；托盘保留-50%居中定位，不触发AI或文件操作。'),
 a('M19','feedback','主题与勾选','切换主题 / 勾选',[duration(420,'backgroundMs','背景过渡'),duration(280,'colorMs','文字和勾选过渡'),n('checkScale','对勾起始缩放',.7,.2,1,'倍',false,.05),color('fromColor','浅色底色','#ebebeb'),color('toColor','深色底色','#17181b'),color('fromInk','浅色文字','#171717'),color('toInk','深色文字','#f3f4f6')],'仅局部预览主题，不修改系统设置或正式项目主题。'),
 a('M20','loop','陪伴球呼吸与眨眼','待机循环',[n('breatheMs','呼吸周期',4000,1500,8000),n('blinkMs','眨眼周期',6000,2000,12000),n('rise','呼吸上浮',4,0,20,'px')],'两个独立循环，观察窗口覆盖两个最长周期；暂停/步进只是确定性采样，不修改陪伴球。'),
 a('M23','overlay','记忆菜单','打开 / 关闭',[duration(300),move(6),n('startScale','起始缩放',.98,.8,1,'倍',true,.005)],'保留memory-menu-in进入效果；不连接Three.js或真实菜单设置。'),
 a('M24','feedback','曲线卡片交互反馈','选择 / 拖控制点',[duration(250),color('baseColor','普通背景','#ffffff'),color('selectedColor','选中背景','#f0f6ff'),color('borderColor','选中边框','#83a7e7'),n('pointX','控制点横坐标',.45,0,1,'归一化',true,.01),n('pointY','控制点纵坐标',0,-2,2,'归一化',true,.01)],'卡片反馈与SVG控制点本身分开；控制点是指针坐标，不把它当成轨迹播放器。'),
 a('M25','overlay','M03左侧体验外壳','打开 / 关闭',[duration(500),n('width','抽屉宽度',240,160,320,'px'),n('closedX','关闭位置',-260,-400,-160,'px')],'左侧外壳的隔离模拟；不复用或更改M04右侧合同。')
];
export function nativeAdapter(id:string){const v=nativeAdapters.find(a=>a.id===id);if(!v)throw Error('未知原生机制适配器：'+id);return v;}
export function defaultNative(id:string):NativeParameters{return {kind:'native',adapter:id,values:Object.fromEntries(nativeAdapter(id).fields.map(f=>[f.key,f.initial]))};}
export function validateNative(input:unknown):NativeParameters{const p=exact(input,['kind','adapter','values']);if(p.kind!=='native'||typeof p.adapter!=='string')throw Error('原生机制合同类型无效');const a=nativeAdapter(p.adapter),values=exact(p.values,a.fields.map(f=>f.key));for(const f of a.fields){const v=values[f.key];if(f.type==='color'?(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v)):(typeof v!=='number'||!Number.isFinite(v)||v<f.min||v>f.max))throw Error(f.label+' 超出范围或单位无效');}if(a.id==='M02'&&Number(values.collapsedWidth)>=Number(values.expandedWidth))throw Error('展开宽度必须大于收起宽度');return structuredClone(input as NativeParameters);}
export type NativeFrame={x:number,y:number,scale:number,opacity:number,width:number,radius:number,rotation:number,dashOffset:number,check:number,content:number,contentY:number,percentX:number,background:string,ink:string,border:string,shadow:number,eye:number,other:number,target:number,ghost:number};
const ease=cubicBezier(.45,0,.2,1),clamp=(n:number)=>Math.max(0,Math.min(1,n)),mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function blend(a:string,b:string,t:number){return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');}
function followSpring(p:NativeParameters,open=true){const v=p.values;return spring({keyframes:open?[0,120]:[120,0],stiffness:Number(v.stiffness),damping:Number(v.damping),mass:Number(v.mass)});}
export function nativeDuration(p:NativeParameters){const v=p.values,n=(k:string)=>Number(v[k]);switch(p.adapter){case'M08':return n('durationMs')+n('contentInMs');case'M09':return n('durationMs')*2+n('loadingMs');case'M10':{const s=followSpring(p);for(let t=0;t<=30000;t+=4)if(s.next(t).done)return t;throw Error('跟随弹簧30秒内未停止，请增加回弹抑制或减少惯性');}case'M14':return 2000;case'M20':return Math.max(n('breatheMs'),n('blinkMs'))*2;case'M18':return Math.max(n('toastMs'),n('dockMs'));case'M19':return Math.max(n('backgroundMs'),n('colorMs'));case'M16':return Math.max(n('hoverMs'),n('pressMs'));case'M13':return Math.max(n('settleMs'),n('rejectMs'));default:return n('durationMs');}}
export function compileNative(input:NativeParameters){const p=validateNative(input),duration=nativeDuration(p),forward=p.adapter==='M10'?followSpring(p):undefined,backward=p.adapter==='M10'?followSpring(p,false):undefined;return {duration,at:(ms:number,open=true,variant='primary')=>sampleNative(p,ms,open,variant,open?forward:backward)};}
// 时间采样不读取DOM或写业务状态；交互适配另用实测坐标和同一参数。
export function sampleNative(p:NativeParameters,ms:number,open=true,variant='primary',follow?:ReturnType<typeof spring>):NativeFrame{
 const v=p.values,n=(k:string)=>Number(v[k]),s=(k:string)=>String(v[k]),progress=(key='durationMs')=>ease(clamp(ms/n(key))),t=p.adapter==='M24'?cubicBezier(.42,0,.58,1)(clamp(ms/n('durationMs'))):progress(),q=open?t:1-t;
 const f:NativeFrame={x:0,y:0,scale:1,opacity:1,width:180,radius:14,rotation:0,dashOffset:30,check:0,content:1,contentY:0,percentX:0,background:'#ffffff',ink:'#171717',border:'#d7dbe3',shadow:0,eye:1,other:1,target:1,ghost:0};
 switch(p.adapter){
 case'M02':f.width=mix(n('collapsedWidth'),n('expandedWidth'),q);break;
 case'M05':f.percentX=n('travelPercent')*q;break;
 case'M08':f.percentX=q*100;f.radius=mix(10,n('radius'),q);f.content=open?ease(clamp((ms-n('durationMs'))/n('contentInMs'))):1-ease(clamp(ms/n('contentOutMs')));f.contentY=open?8*(1-f.content):5*(1-f.content);break;
 case'M09':{const d=n('durationMs'),done=d+n('loadingMs');f.width=mix(n('idleWidth'),n('busyWidth'),ease(clamp(ms/d)));f.radius=mix(10,n('busyWidth')/2,ease(clamp(ms/d)));const turns=Math.max(0,(ms-d)/n('spinMs'));f.rotation=(Math.floor(turns)+cubicBezier(.45,0,.55,1)(turns%1))*360;f.check=ms>=done?1:0;f.dashOffset=n('dashLength')*(1-ease(clamp((ms-done)/d)));f.content=ms<d?1-ease(clamp(ms/d)):0;f.background=ms>=done?'#80aa6e':'#ffffff';break;}
 case'M10':{f.x=(follow??followSpring(p,open)).next(ms).value;f.scale=n('liftScale');break;}
 case'M11':f.x=196*q;break;
 case'M12':f.width=92;f.other=mix(1,n('other'),q);f.target=mix(1,n('target'),q);f.ghost=n('ghost')*q;break;
 case'M13':if(variant==='reject'){const k=clamp(ms/n('rejectMs'))*3,i=Math.min(2,Math.floor(k)),points=[0,n('shakeLeft'),n('shakeRight'),0];f.x=mix(points[i],points[i+1],ease(k-i));}else f.x=120*(1-ease(clamp(ms/n('settleMs'))));break;
 case'M14':break;
 case'M16':{const press=variant==='press',u=progress(press?'pressMs':'hoverMs'),z=open?u:1-u;f.y=(press?n('pressY'):n('hoverY'))*z;f.scale=press?mix(1,n('pressScale'),z):1;f.background=blend(s('baseColor'),s('hoverColor'),z);f.border=variant==='focus'?'#2563eb':'#d7dbe3';f.shadow=press?0:6*z;break;}
 case'M17':f.y=n('distance')*(1-t);f.opacity=open?t:0;break;
 case'M18':{const dock=variant==='secondary',u=progress(dock?'dockMs':'toastMs');f.y=n(dock?'dockY':'toastY')*(1-u);f.opacity=open?u:0;break;}
 case'M19':{const b=progress('backgroundMs'),c=progress('colorMs'),z=open?b:1-b,h=open?c:1-c;f.background=blend(s('fromColor'),s('toColor'),z);f.ink=blend(s('fromInk'),s('toInk'),h);f.check=h;f.scale=mix(n('checkScale'),1,h);break;}
 case'M20':{const b=(ms%n('breatheMs'))/n('breatheMs'),u=b<.5?cubicBezier(.42,0,.58,1)(b*2):1-cubicBezier(.42,0,.58,1)((b-.5)*2);f.y=-n('rise')*u;const eye=(ms%n('blinkMs'))/n('blinkMs'),blinkEase=cubicBezier(.25,.1,.25,1);f.eye=eye<.42||eye>=.46?1:eye<.44?mix(1,.1,blinkEase((eye-.42)/.02)):mix(.1,1,blinkEase((eye-.44)/.02));break;}
 case'M23':f.y=n('distance')*(1-t);f.scale=mix(n('startScale'),1,t);f.opacity=open?t:0;break;
 case'M24':f.background=blend(s('baseColor'),s('selectedColor'),q);f.border=blend('#d7dbe3',s('borderColor'),q);f.shadow=8*q;break;
 case'M25':f.x=n('closedX')*(1-q);f.width=n('width');break;
 }
 return f;
}
