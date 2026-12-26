import {spring} from 'framer-motion';
import {validateMotion,type MotionConfig} from './plans.ts';
// 与Framer Motion 11共享布局相同的0→1000投影弹簧，不自行仿写物理算法。
export function makeTrajectory(input:MotionConfig){
 const config=validateMotion(input);
 const generator=spring({keyframes:[0,1000],...(config.mode==='physics'?{stiffness:config.stiffness,damping:config.damping,restDelta:config.restDelta}:{duration:config.durationMs,bounce:config.bounce})});
 let duration=config.mode==='duration'?config.durationMs:0;
 if(!duration){for(let t=0;t<=30000;t++){if(generator.next(t).done){duration=t;break;}}if(!duration)throw Error('此弹簧30秒内未收敛，请调整参数');}
 return {duration,at:(time:number)=>time>=duration?1000:generator.next(Math.max(0,time)).value};
}
