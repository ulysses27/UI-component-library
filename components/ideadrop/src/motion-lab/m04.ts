import {exact} from './model.ts';
import {validate2D,type Motion2D,type Frame2D} from './motion2D.ts';
import {compile2D} from './motion2DEngine.ts';
export type M04Parameters={kind:'drawer',side:'right',enter:Motion2D,exit:Motion2D,scrim:{opacity:number,enterMs:number,exitMs:number},content:Motion2D,height:{previewOnly:true,compact:number,expanded:number,durationMs:number}};
export type M04Frame={panel:Frame2D,scrim:number,groups:Frame2D[],height:number};
const rest=():Frame2D=>({x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:0,blur:0,shadow:0});
function segment(from:Partial<Frame2D>,to:Partial<Frame2D>,durationMs:number,delayMs=0,count=1,eachMs=0):Motion2D{return {kind:'2d',from:{...rest(),...from},to:{...rest(),...to},transition:{mode:'tween',durationMs,delayMs,ease:{type:'bezier',points:[.32,0,.18,1]}},stagger:{count,eachMs,order:'forward'}};}
export function defaultM04():M04Parameters{return {kind:'drawer',side:'right',enter:segment({x:240,opacity:0},{},460),exit:segment({},{x:240,opacity:0},320),scrim:{opacity:.32,enterMs:300,exitMs:320},content:segment({y:8,opacity:0},{},240,70,3,45),height:{previewOnly:true,compact:320,expanded:500,durationMs:360}};}
export function drawerCandidates(){const a=defaultM04(),b=defaultM04();if(b.enter.transition.mode==='tween')b.enter.transition.durationMs=260;if(b.exit.transition.mode==='tween')b.exit.transition.durationMs=200;b.scrim={opacity:.26,enterMs:180,exitMs:220};b.content=segment({y:4,opacity:0},{},180,20,3,15);b.height.durationMs=220;return [{id:'A',name:'[M04] A 轻柔滑入',description:'460ms舒缓滑入，内容分组自然衔接；适合阅读和较多内容。',parameters:a},{id:'B',name:'[M04] B 迅捷响应',description:'260ms紧凑滑入，内容更早出现；适合高频导航。两套均无夸张回弹。',parameters:b}];}
function num(v:unknown,min:number,max:number){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('M04参数超出支持范围');}
export function validateM04(input:unknown):M04Parameters{
 const p=exact(input,['kind','side','enter','exit','scrim','content','height']) as unknown as M04Parameters;if(p.kind!=='drawer'||p.side!=='right')throw Error('本候选规则只支持右侧抽屉');
 for(const key of ['enter','exit','content']as const){validate2D(p[key]);compile2D(p[key]);for(const f of [p[key].from,p[key].to])if(f.rotate||f.borderRadius||f.blur||f.shadow||f.scale!==1)throw Error('M04只使用位移和透明度；不增加缩放装饰');}
 if(p.enter.stagger.count!==1||p.exit.stagger.count!==1||p.enter.stagger.eachMs||p.exit.stagger.eachMs||p.content.stagger.count!==3)throw Error('抽屉主体固定单个、内容固定三组');
 if(p.enter.from.x<240||p.enter.from.x>400||p.exit.to.x<240||p.exit.to.x>400||p.enter.from.y||p.enter.to.y||p.exit.from.y||p.exit.to.y||p.enter.to.x||p.exit.from.x||p.content.from.x||p.content.to.x)throw Error('右侧主体保持水平，关闭位置必须在抽屉外');
 if(p.enter.to.opacity!==1||p.exit.from.opacity!==1||p.exit.to.opacity!==0||p.content.from.opacity!==0||p.content.to.opacity!==1||p.content.to.y!==0||p.exit.transition.delayMs!==0)throw Error('抽屉起终点或退出延迟无效');
 exact(p.scrim,['opacity','enterMs','exitMs']);num(p.scrim.opacity,0,.7);num(p.scrim.enterMs,100,1800);num(p.scrim.exitMs,100,1800);
 exact(p.height,['previewOnly','compact','expanded','durationMs']);if(p.height.previewOnly!==true)throw Error('高度变化仅为隔离模拟，不是生产能力');num(p.height.compact,260,400);num(p.height.expanded,420,540);num(p.height.durationMs,100,1500);return structuredClone(p);
}
export function closedM04(p:M04Parameters):M04Frame{return {panel:{...p.enter.from},scrim:0,groups:Array.from({length:3},()=>({...p.content.from})),height:p.height.expanded};}
export function compileM04(input:M04Parameters,open:boolean,expanded:boolean,current:M04Frame){const p=validateM04(input),panel=compile2D({...open?p.enter:p.exit,from:current.panel}),groups=current.groups.map((f,i)=>compile2D({...p.content,from:f,to:open?p.content.to:p.content.from,transition:{...p.content.transition,delayMs:open?p.content.transition.delayMs+(p.content.stagger.order==='forward'?i:2-i)*p.content.stagger.eachMs:0},stagger:{count:1,eachMs:0,order:'forward'}}));
 const height=compile2D(segment({y:current.height},{y:expanded?p.height.expanded:p.height.compact},p.height.durationMs)),scrimMs=open?p.scrim.enterMs:p.scrim.exitMs,duration=Math.max(panel.duration,...groups.map(r=>r.duration),(Math.abs(current.height-(expanded?p.height.expanded:p.height.compact))>.001?height.duration:0),scrimMs),scrim=compile2D(segment({opacity:current.scrim},{opacity:open?p.scrim.opacity:0},scrimMs,open?0:duration-scrimMs));return {duration,at:(ms:number):M04Frame=>({panel:panel.at(ms),scrim:scrim.at(ms).opacity,groups:groups.map(r=>r.at(ms)),height:height.at(ms).y})};
}
