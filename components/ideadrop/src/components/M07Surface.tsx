import {Children,useEffect,useRef,useState,type ReactNode,type RefObject} from 'react';
import {usePresence} from 'framer-motion';
import {closedM07,compileM07,validateM07,type M07Parameters} from '../motion-lab/m07';
import './m07.css';
const transform=(f:{y:number,scale:number})=>`translateY(${f.y}px) scale(${f.scale})`;
export function M07Surface({parameters,children,className,onDismiss,panelRef,reduced=false,preview=false,rate=1}:{parameters:M07Parameters,children:ReactNode,className:string,onDismiss?:()=>void,panelRef:RefObject<HTMLElement>,reduced?:boolean,preview?:boolean,rate?:number}){
 const [present,safeToRemove]=usePresence(),[frame,setFrame]=useState(()=>closedM07(parameters)),current=useRef(frame),serial=useRef(0),key=JSON.stringify(parameters);
 useEffect(()=>{const p=validateM07(parameters),run=compileM07(p,present!==false,current.current),generation=++serial.current;let raf=0,start:number|undefined;
  const tick=(now:number)=>{if(generation!==serial.current)return;start??=now;const ms=reduced?run.duration:(now-start)*rate,next=run.at(ms);current.current=next;setFrame(next);if(ms<run.duration)raf=requestAnimationFrame(tick);else if(present===false)safeToRemove?.();};
  raf=requestAnimationFrame(tick);return()=>{serial.current++;cancelAnimationFrame(raf);};
 },[present,key,reduced,rate]);
 // children中的四个区域来自真实详情结构；关闭按钮位于动画分组之外。
 const nodes=Children.toArray(children);
 return <div className={'overlay m07-overlay'+(preview?' m07-preview-overlay':'')} data-m07-state={present===false?'closing':'open'} aria-hidden={present===false} style={{pointerEvents:present===false?'none':'auto'}} onClick={()=>{if(present!==false)onDismiss?.();}}>
  <div className="m07-scrim" aria-hidden="true" style={{opacity:frame.scrim}}/>
  <section ref={panelRef} role="dialog" aria-modal={!preview} className={className+' m07-panel'} style={{opacity:frame.panel.opacity,transform:transform(frame.panel)}} onClick={e=>e.stopPropagation()}>
   {nodes.map((child,i)=>i===0?<div className="m07-close" key="close">{child}</div>:<div className="m07-group" data-m07-group={i-1} key={i} style={{opacity:frame.groups[Math.min(i-1,3)].opacity,transform:transform(frame.groups[Math.min(i-1,3)])}}>{child}</div>)}
  </section>
 </div>;
}
