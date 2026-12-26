import {compileNative,type NativeParameters} from './nativeMotion.ts';
import {validateForDefinition,type Definition,type DesignParameters} from './contracts.ts';import {compile2D} from './motion2DEngine.ts';import {makeTrajectory} from './timeline.ts';import {closedM04,compileM04,type M04Parameters} from './m04.ts';import {closedM07,compileM07,type M07Parameters} from './m07.ts';import type {Frame2D,Motion2D} from './motion2D.ts';import type {MotionConfig} from './plans.ts';
export type AssetFrame={panel:Frame2D,groups:Frame2D[],scrim:number,height?:number};
const neutral:Frame2D={x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:0,blur:0,shadow:0};
// 基础比较投影，不改变合同或声称这是生产组件；不同合同继续使用原采样器。
export function compileAssetPreview(definition:Definition,input:DesignParameters,open=true):{duration:number,at:(ms:number)=>AssetFrame}{const p=validateForDefinition(definition,input);
 if(definition.motionKind==='NATIVE'){const v=p as NativeParameters,r=compileNative(v);return {duration:r.duration,at:ms=>{const f=r.at(ms,open);return {panel:{...neutral,x:f.x,y:f.y,scale:f.scale,opacity:f.opacity,borderRadius:f.radius},groups:[],scrim:0};}};}
 if(definition.motionKind==='M04'){const v=p as M04Parameters,from=closedM04(v),end=compileM04(v,true,true,from);return compileM04(v,open,true,open?from:end.at(end.duration));}
 if(definition.motionKind==='M07'){const v=p as M07Parameters,from=closedM07(v),end=compileM07(v,true,from);return compileM07(v,open,open?from:end.at(end.duration));}
 if(definition.motionKind==='G2D'){const v=p as Motion2D,r=compile2D(open?v:{...v,from:v.to,to:v.from});return {duration:r.duration,at:ms=>({panel:r.at(ms),groups:Array.from({length:v.stagger.count},(_,i)=>r.at(ms,i)),scrim:0})};}
 const r=makeTrajectory(p as MotionConfig);return {duration:r.duration,at:ms=>({panel:{...neutral,y:(open?r.at(ms)/1000:1-r.at(ms)/1000)*140},groups:[],scrim:0})};
}
