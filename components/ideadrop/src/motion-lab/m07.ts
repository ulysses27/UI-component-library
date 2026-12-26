import {exact} from './model.ts';
import {validate2D,type Motion2D,type Frame2D} from './motion2D.ts';
import {compile2D} from './motion2DEngine.ts';
export type M07Parameters={kind:'dialog',enter:Motion2D,exit:Motion2D,scrim:{opacity:number,enterMs:number,exitMs:number},content:Motion2D};
export type M07Frame={panel:Frame2D,scrim:number,groups:Frame2D[]};
const frame:Frame2D={x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:0,blur:0,shadow:0};
function segment(from:Partial<Frame2D>,to:Partial<Frame2D>,durationMs:number,delayMs=0,count=1,eachMs=0):Motion2D{return {kind:'2d',from:{...frame,...from},to:{...frame,...to},transition:{mode:'tween',durationMs,delayMs,ease:{type:'bezier',points:[.45,0,.2,1]}},stagger:{count,eachMs,order:'forward'}};}
export function defaultM07():M07Parameters{return {kind:'dialog',enter:segment({opacity:0,scale:.96,y:18},{},460),exit:segment({},{opacity:0,scale:.98,y:9},300),scrim:{opacity:.36,enterMs:280,exitMs:300},content:segment({opacity:0,y:8},{},280,100,4,45)};}
function number(v:unknown,min:number,max:number){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('M07遮罩数值超出范围');}
export function validateM07(value:unknown):M07Parameters{
 const p=exact(value,['kind','enter','exit','scrim','content']) as unknown as M07Parameters;if(p.kind!=='dialog')throw Error('不是M07弹窗参数');
 for(const k of ['enter','exit','content']as const){validate2D(p[k]);compile2D(p[k]);for(const f of [p[k].from,p[k].to])if(f.borderRadius||f.blur||f.shadow||f.rotate||f.x)throw Error('M07仅支持垂直位移、缩放和透明度，不改变原有视觉设计');}
 exact(p.scrim,['opacity','enterMs','exitMs']);number(p.scrim.opacity,0,.8);number(p.scrim.enterMs,80,2000);number(p.scrim.exitMs,80,2000);
 if(p.enter.stagger.count!==1||p.exit.stagger.count!==1||p.enter.stagger.eachMs||p.exit.stagger.eachMs||p.content.stagger.count!==4)throw Error('M07主体单段、内容固定四个区域');
 if(p.exit.transition.delayMs!==0)throw Error('M07退出不能延迟，避免关闭后残留');
 if(p.enter.to.opacity!==1||p.enter.to.y!==0||p.exit.from.opacity!==1||p.exit.from.scale!==p.enter.to.scale||p.exit.from.y!==0||p.exit.to.opacity!==0||p.content.from.opacity!==0||p.content.to.opacity!==1||p.content.to.scale!==1||p.content.to.y!==0)throw Error('M07起终点必须保证打开可见、关闭隐藏');
 return structuredClone(p);
}
export function closedM07(p:M07Parameters):M07Frame{return {panel:{...p.enter.from},scrim:0,groups:Array.from({length:4},()=>({...p.content.from}))};}
// 生产与三层预览共用采样器；中断从当前画面接续，不声称继承物理速度。
export function compileM07(input:M07Parameters,open:boolean,from:M07Frame){
 const p=validateM07(input),part=open?p.enter:p.exit;
 const panel=compile2D({...part,from:from.panel}),groups=from.groups.map((f,i)=>compile2D({...p.content,from:f,to:open?p.content.to:p.content.from,transition:{...p.content.transition,delayMs:open?p.content.transition.delayMs+(p.content.stagger.order==='forward'?i:3-i)*p.content.stagger.eachMs:0},stagger:{count:1,eachMs:0,order:'forward'}}));
 const scrimMs=open?p.scrim.enterMs:p.scrim.exitMs,duration=Math.max(panel.duration,...groups.map(g=>g.duration),scrimMs),scrimRun=compile2D(segment({opacity:from.scrim},{opacity:open?p.scrim.opacity:0},scrimMs,open?0:duration-scrimMs));
 return {duration,at:(ms:number):M07Frame=>({panel:panel.at(ms),scrim:scrimRun.at(ms).opacity,groups:groups.map(g=>g.at(ms))})};
}
export function m07Presets(){const gentle=defaultM07(),fast=defaultM07(),spring=defaultM07();if(fast.enter.transition.mode==='tween')fast.enter.transition.durationMs=260;if(fast.exit.transition.mode==='tween')fast.exit.transition.durationMs=180;fast.content.transition={mode:'tween',durationMs:180,delayMs:40,ease:{type:'named',name:'easeInOut'}};fast.content.stagger.eachMs=25;fast.scrim={opacity:.36,enterMs:180,exitMs:180};spring.enter.transition={mode:'spring',stiffness:260,damping:25,mass:1,restProgress:.001,restSpeed:.01,delayMs:0};return [{name:'[M07] 柔和展开',parameters:gentle},{name:'[M07] 快速清晰',parameters:fast},{name:'[M07] 轻弹进入',parameters:spring}];}
