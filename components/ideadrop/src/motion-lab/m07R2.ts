import {freezeDeep} from './model.ts';
import {validateM07,defaultM07,type M07Parameters} from './m07.ts';
import {m07ProductionParameters} from '../motion/m07Production.ts';

// 精修只改变有限参数，不新增契约字段或运动机制。
export function refineM07R1(base:M07Parameters):M07Parameters{
 const p=validateM07(base);
 if(p.enter.transition.mode!=='tween'||p.exit.transition.mode!=='tween'||p.content.transition.mode!=='tween')throw Error('当前精修仅适用于已验收的时间缓动R1，不自动转换弹簧');
 p.enter.from.scale=.975;p.enter.from.y=10;p.enter.transition.durationMs=440;p.enter.transition.ease={type:'bezier',points:[.32,0,.18,1]};
 p.exit.to.scale=.99;p.exit.to.y=5;p.exit.transition.durationMs=260;p.exit.transition.ease={type:'bezier',points:[.4,0,.3,1]};
 p.scrim={opacity:.32,enterMs:300,exitMs:280};
 p.content.from.y=4;p.content.transition.durationMs=260;p.content.transition.delayMs=60;p.content.transition.ease={type:'bezier',points:[.32,0,.18,1]};p.content.stagger.eachMs=22;
 return validateM07(p);
}
// 仅隔离运行入口导入；普通App仅导入已正式交付的m07Production.ts。
export const m07R2PreviewParameters=freezeDeep(refineM07R1(defaultM07()));
