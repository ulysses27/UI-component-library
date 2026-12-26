import {motionTokens} from '../motion.tokens.ts';

export type SidebarSpring={stiffness:number,damping:number,restDelta:number};
export const sidebarSpring=Object.freeze({...motionTokens.spring.shift});
export const sidebarRanges={stiffness:{min:40,max:700,step:1},damping:{min:4,max:70,step:1},restDelta:{min:.01,max:2,step:.01}};
export function validateSidebarSpring(value:SidebarSpring):SidebarSpring{
 for(const key of ['stiffness','damping','restDelta'] as const){
  const n=value[key],range=sidebarRanges[key];
  if(typeof n!=='number'||!Number.isFinite(n)||n<range.min||n>range.max)throw new Error('无效侧栏弹簧参数：'+key);
 }
 return {stiffness:value.stiffness,damping:value.damping,restDelta:value.restDelta};
}
