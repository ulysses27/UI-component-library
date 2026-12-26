import {exact,canonical} from './model.ts';
export type Frame2D={x:number,y:number,scale:number,rotate:number,opacity:number,borderRadius:number,blur:number,shadow:number};
export type Ease2D={type:'named',name:'linear'|'easeIn'|'easeOut'|'easeInOut'}|{type:'bezier',points:[number,number,number,number]};
export type Tween2D={mode:'tween',durationMs:number,delayMs:number,ease:Ease2D};
export type Spring2D={mode:'spring',stiffness:number,damping:number,mass:number,restProgress:number,restSpeed:number,delayMs:number};
export type Motion2D={kind:'2d',from:Frame2D,to:Frame2D,transition:Tween2D|Spring2D,stagger:{count:number,eachMs:number,order:'forward'|'reverse'}};
export const frameRanges={x:[-600,600,1],y:[-600,600,1],scale:[.1,3,.01],rotate:[-720,720,1],opacity:[0,1,.01],borderRadius:[0,80,1],blur:[0,24,.1],shadow:[0,40,1]} as const;
const end=():Frame2D=>({x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:16,blur:0,shadow:8});
export const default2D=():Motion2D=>({kind:'2d',from:{...end(),y:24,opacity:0,shadow:0},to:end(),transition:{mode:'tween',durationMs:600,delayMs:0,ease:{type:'named',name:'easeInOut'}},stagger:{count:1,eachMs:80,order:'forward'}});
export const spring2D=():Spring2D=>({mode:'spring',stiffness:260,damping:24,mass:1,restProgress:.001,restSpeed:.01,delayMs:0});
function number(v:unknown,min:number,max:number,label:string){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error(`${label} 必须是 ${min}～${max} 的有限数值`);}
function shape(value:unknown,fields:string[],path:string){
 if(value&&typeof value==='object'&&!Array.isArray(value)){const keys=Object.keys(value),unknown=keys.filter(k=>!fields.includes(k)),missing=fields.filter(k=>!keys.includes(k));if(unknown.length||missing.length)throw Error([...unknown.map(k=>(path?path+'.':'')+k+'：未知字段，不能丢弃'),...missing.map(k=>(path?path+'.':'')+k+'：缺失，不能补默认值')].join('；'));}
 return exact(value,fields);
}
export function validate2D(input:unknown):Motion2D{
 const o=shape(input,['kind','from','to','transition','stagger'],'');if(o.kind!=='2d')throw Error('不是G2D二维参数，不能混入M01投影参数');
 for(const side of ['from','to']){const frame=shape(o[side],Object.keys(frameRanges),side);for(const [key,[min,max]]of Object.entries(frameRanges))number(frame[key],min,max,side+'.'+key);}
 const t=o.transition as Record<string,unknown>;if(t?.mode==='tween'){shape(t,['mode','durationMs','delayMs','ease'],'transition');number(t.durationMs,100,5000,'durationMs');const ease=t.ease as Record<string,unknown>;if(ease?.type==='named'){shape(ease,['type','name'],'transition.ease');if(!['linear','easeIn','easeOut','easeInOut'].includes(ease.name as string))throw Error('未知缓动曲线');}else if(ease?.type==='bezier'){shape(ease,['type','points'],'transition.ease');if(!Array.isArray(ease.points)||ease.points.length!==4)throw Error('Bezier需要4个控制点数值');ease.points.forEach((p,i)=>number(p,i%2?-2:0,i%2?2:1,'Bezier控制点'+i));}else throw Error('未知缓动定义');}
 else if(t?.mode==='spring'){shape(t,['mode','stiffness','damping','mass','restProgress','restSpeed','delayMs'],'transition');number(t.stiffness,40,700,'stiffness');number(t.damping,4,70,'damping');number(t.mass,.1,5,'mass');number(t.restProgress,.0001,.02,'restProgress（0→1归一化）');number(t.restSpeed,.001,.5,'restSpeed（进度/秒）');}
 else throw Error('未知二维运动模式');number(t.delayMs,0,2000,'delayMs');const s=shape(o.stagger,['count','eachMs','order'],'stagger');number(s.count,1,6,'stagger.count');if(!Number.isInteger(s.count))throw Error('交错对象数量必须是整数');number(s.eachMs,0,500,'stagger.eachMs');if(!['forward','reverse'].includes(s.order as string))throw Error('交错顺序无效');return structuredClone(input) as Motion2D;
}
export function basic2D(input:Motion2D,key:'speed'|'amplitude'|'softness'|'extent'|'intensity',value:number){const p=validate2D(input);if(key==='amplitude')p.from.y=value;else if(key==='extent')p.from.scale=value;else if(key==='intensity')p.from.opacity=value;else if(key==='speed'){if(p.transition.mode!=='tween')throw Error('物理模式的速度由弹簧参数决定，不设置虚构时长');p.transition.durationMs=value;}else{if(p.transition.mode!=='spring')throw Error('Tween柔和程度使用曲线选择，不混入阻尼');p.transition.damping=value;}return validate2D(p);}
export function presets2D(){const fade=default2D(),slide=default2D(),expand=default2D(),elastic=default2D();slide.from.x=-80;slide.from.y=0;expand.from.scale=.75;expand.from.y=0;elastic.transition=spring2D();return [{name:'轻盈淡入',value:fade},{name:'横向滑入',value:slide},{name:'缩放展开',value:expand},{name:'弹性进入',value:elastic}];}
export function presetName(p:Motion2D){return presets2D().find(s=>canonical(s.value)===canonical(p))?.name??'自定义';}
