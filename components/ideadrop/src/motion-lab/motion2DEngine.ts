import {cubicBezier,spring} from 'framer-motion';
import {validate2D,type Motion2D,type Ease2D,type Frame2D} from './motion2D.ts';
export const curves={linear:{name:'线性',help:'匀速变化',points:[0,0,1,1]},easeIn:{name:'缓入',help:'起步慢，末段加快',points:[.42,0,1,1]},easeOut:{name:'缓出',help:'起步快，末段放缓',points:[0,0,.58,1]},easeInOut:{name:'缓入缓出',help:'两端柔和，中段更快',points:[.42,0,.58,1]}} as const;
export function easing2D(e:Ease2D){const p=e.type==='bezier'?e.points:curves[e.name].points;return cubicBezier(p[0],p[1],p[2],p[3]);}
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
export function compile2D(input:Motion2D){
 const parameters=validate2D(input),t=parameters.transition;
 const generator=t.mode==='spring'?spring({keyframes:[0,1],stiffness:t.stiffness,damping:t.damping,mass:t.mass,restDelta:t.restProgress,restSpeed:t.restSpeed}):null;
 let motionDuration=t.mode==='tween'?t.durationMs:0;
 if(generator){for(let ms=0;ms<=30000;ms+=4)if(generator.next(ms).done){motionDuration=ms;break;}if(!motionDuration)throw Error('弹簧30秒内未收敛，不能预览或保存该组合');}
 const ease=t.mode==='tween'?easing2D(t.ease):null,duration=t.delayMs+motionDuration+(parameters.stagger.count-1)*parameters.stagger.eachMs;
 function at(time:number,index=0):Frame2D{
  const order=parameters.stagger.order==='forward'?index:parameters.stagger.count-1-index,local=Math.max(0,time-t.delayMs-order*parameters.stagger.eachMs);
  const progress=local>=motionDuration?1:generator?generator.next(local).value:ease!(clamp(local/motionDuration,0,1));
  const result={} as Frame2D;for(const k of Object.keys(parameters.from) as (keyof Frame2D)[])result[k]=parameters.from[k]+(parameters.to[k]-parameters.from[k])*progress;
  result.opacity=clamp(result.opacity,0,1);result.scale=Math.max(.01,result.scale);for(const k of ['borderRadius','blur','shadow']as const)result[k]=Math.max(0,result[k]);return result;
 }
 return {parameters,duration,motionDuration,at};
}
export function style2D(f:Frame2D){return {transform:`translate(${f.x}px, ${f.y}px) scale(${f.scale}) rotate(${f.rotate}deg)`,opacity:f.opacity,borderRadius:`${f.borderRadius}px`,filter:`blur(${f.blur}px)`,boxShadow:`0 ${f.shadow/2}px ${f.shadow*2}px rgba(0,0,0,.18)`};}
