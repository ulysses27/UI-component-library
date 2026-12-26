import {validate2D,type Motion2D,type Frame2D} from '../motion-lab/motion2D.ts';
import {compile2D} from '../motion-lab/motion2DEngine.ts';
export const pageRest=():Frame2D=>({x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:0,blur:0,shadow:0});
export function defaultPageMotion():Motion2D{return {kind:'2d',from:{...pageRest(),y:10,opacity:0},to:pageRest(),transition:{mode:'tween',durationMs:320,delayMs:0,ease:{type:'bezier',points:[.32,0,.18,1]}},stagger:{count:1,eachMs:0,order:'forward'}};}
export function validatePageMotion(input:unknown){const p=validate2D(input);if(p.stagger.count!==1||p.stagger.eachMs!==0||p.stagger.order!=='forward')throw Error('页面适配仅支持单页，不复制业务页面或播放交错');if(Object.keys(pageRest()).some(k=>p.to[k as keyof Frame2D]!==pageRest()[k as keyof Frame2D]))throw Error('页面终点必须回到原布局、清晰且完全可见');return p;}
export function compilePageMotion(input:Motion2D,open:boolean,current:Frame2D){const p=validatePageMotion(input);return compile2D({...p,from:{...current},to:{...(open?p.to:p.from)}});}
export function pagePresets(){const gentle=defaultPageMotion(),left=defaultPageMotion(),right=defaultPageMotion(),scale=defaultPageMotion();left.from.x=-20;left.from.y=0;right.from.x=20;right.from.y=0;scale.from.scale=.985;scale.from.y=0;return [{name:'[M06] 轻柔衔接',value:gentle},{name:'[M06] 从左滑入',value:left},{name:'[M06] 从右滑入',value:right},{name:'[M06] 轻微缩放',value:scale}];}
