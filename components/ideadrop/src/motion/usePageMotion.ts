import {useEffect,useRef,useCallback} from 'react';
import type {Frame2D,Motion2D} from '../motion-lab/motion2D';
import {style2D} from '../motion-lab/motion2DEngine';
import {compilePageMotion,validatePageMotion} from './pageMotion';
export function usePageMotion(parameters:Motion2D,reduced:boolean){
 const frame=parameters.to,surface=useRef<HTMLDivElement>(null),current=useRef<Frame2D>(frame),request=useRef(0),finish=useRef<((completed:boolean)=>void)|null>(null);
 const stop=useCallback(()=>{cancelAnimationFrame(request.current);finish.current?.(false);finish.current=null;},[]);
 const move=useCallback((open:boolean,reset=false):Promise<boolean>=>{stop();const p=validatePageMotion(parameters),start=reset&&open?{...p.from}:current.current,run=compilePageMotion(p,open,start);return new Promise(resolve=>{
  finish.current=resolve;const update=(f:Frame2D)=>{current.current=f;if(surface.current)Object.assign(surface.current.style,style2D(f));};
  if(reduced){update(open?p.to:p.from);finish.current=null;resolve(true);return;}
  update(start);const began=performance.now();const tick=(now:number)=>{const ms=Math.min(run.duration,now-began);update(run.at(ms));if(ms<run.duration)request.current=requestAnimationFrame(tick);else{finish.current=null;resolve(true);}};request.current=requestAnimationFrame(tick);
 });},[parameters,reduced,stop]);
 useEffect(()=>stop,[stop]);return {frame,surface,move,stop};
}
