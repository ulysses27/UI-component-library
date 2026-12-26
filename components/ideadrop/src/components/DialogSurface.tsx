import {M07Surface} from './M07Surface';
import type {M07Parameters} from '../motion-lab/m07';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {motion,useIsPresent} from 'framer-motion';
import {motionTokens as t} from '../motion.tokens';
import {useMotionPreference} from '../motion/useMotionPreference';
import type {MorphOrigin} from '../motion/morphOrigin';
import './dialog.css';
const hiddenTriggers=new WeakMap<HTMLElement,{count:number,visibility:string}>();
const dialogStack:HTMLElement[]=[];
export default function DialogSurface({children,className='modal',onDismiss,reduced=false,origin,m07,preview=false,rate=1}:{children:ReactNode,className?:string,onDismiss?:()=>void,reduced?:boolean,origin?:MorphOrigin|null,m07?:M07Parameters,preview?:boolean,rate?:number}){
 const ref=useRef<HTMLElement>(null),reduce=useMotionPreference(reduced),present=useIsPresent(),source=useRef(origin).current;
 const morph=!!source&&!reduce,[phase,setPhase]=useState('opening'),[target,setTarget]=useState<{left:number,top:number,width:number,height:number}|null>(null);
 const [panelColor,setPanelColor]=useState('#fff');
 useLayoutEffect(()=>{
  if(!morph||!ref.current)return;const el=ref.current;
  const measure=()=>{const r=el.getBoundingClientRect();setTarget(old=>old&&Math.abs(old.left-r.left)+Math.abs(old.top-r.top)+Math.abs(old.width-r.width)+Math.abs(old.height-r.height)<.5?old:{left:r.left,top:r.top,width:r.width,height:r.height});setPanelColor(getComputedStyle(el).getPropertyValue('--module-bg').trim()||'#fff');};
  measure();const observer=new ResizeObserver(measure);observer.observe(el);window.addEventListener('resize',measure);return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
 },[morph]);
 useLayoutEffect(()=>{
  if(!morph||!source?.element)return;const el=source.element,stored=hiddenTriggers.get(el)||{count:0,visibility:el.style.visibility};stored.count++;hiddenTriggers.set(el,stored);el.style.visibility='hidden';el.setAttribute('data-morph-hidden','true');
  return()=>{stored.count--;if(!stored.count){el.style.visibility=stored.visibility;el.removeAttribute('data-morph-hidden');hiddenTriggers.delete(el);}};
 },[morph,source]);
 useEffect(()=>{
  if(preview)return;
  const previous=source?.element||document.activeElement as HTMLElement|null,el=ref.current;
  if(el&&!el.contains(document.activeElement))el.querySelector<HTMLElement>('input,textarea,button,select')?.focus();
  const key=(event:KeyboardEvent)=>{if(event.key!=='Tab'||!el||!el.contains(document.activeElement))return;const nodes=Array.from(el.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')).filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(!first)return;if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}};
  document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);if(previous?.isConnected&&(el?.contains(document.activeElement)||document.activeElement===document.body))previous.focus({preventScroll:true});};
 },[source,preview]);
 useEffect(()=>{
  const el=ref.current;if(!el||preview)return;dialogStack.push(el);
  const blockBackground=(event:Event)=>{if(dialogStack.at(-1)===el&&event.target instanceof Node&&!el.contains(event.target)&&event.cancelable)event.preventDefault();};
  document.addEventListener('wheel',blockBackground,{passive:false});document.addEventListener('touchmove',blockBackground,{passive:false});
  return()=>{const index=dialogStack.indexOf(el);if(index>=0)dialogStack.splice(index,1);document.removeEventListener('wheel',blockBackground);document.removeEventListener('touchmove',blockBackground);};
 },[preview]);
 const transition={duration:reduce?0:t.timing.dialog,ease:t.ease.inOut};
 const returnRect=source?.element.isConnected?(()=>{const r=source.element.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height};})():source?.rect;
 if(m07)return <M07Surface parameters={m07} panelRef={ref} className={className} onDismiss={onDismiss} reduced={reduce} preview={preview} rate={rate}>{children}</M07Surface>;
 return <motion.div className={'overlay '+(morph?'morph-overlay':'')} aria-hidden={!present&&!morph} style={{pointerEvents:present?'auto':'none'}} initial={morph?false:{opacity:0}} animate={{opacity:1}} exit={morph?{}:{opacity:0}} transition={transition} onClick={onDismiss}>
  {morph&&<>
   <motion.div className="dialog-scrim" aria-hidden="true" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={transition}/>
   <motion.div className="morph-surface" aria-hidden="true" initial={{...source!.rect,borderRadius:source!.radius,backgroundColor:source!.color}} animate={target?{...target,borderRadius:24,backgroundColor:panelColor}:source!.rect} exit={{...returnRect,borderRadius:source!.radius,backgroundColor:source!.color,boxShadow:'0 0 0 #0000'}} transition={{duration:t.timing.morph,ease:t.ease.inOut}} onAnimationComplete={()=>{if(present&&target)setPhase('open');}}>
    <motion.span className="morph-trigger-copy" initial={{opacity:1}} animate={{opacity:0}} exit={{opacity:1}} transition={{duration:.13,delay:present?0:.34}}>{source!.label}</motion.span>
   </motion.div>
  </>}
  <motion.section ref={ref} role="dialog" aria-modal="true" data-morph-phase={morph?(present?phase:'closing'):'open'} className={className+(morph?' has-morph':'')} initial={morph?false:{opacity:0,y:18,scale:.985}} animate={{opacity:1,y:0,scale:1}} exit={morph?{}:{opacity:0,y:9,scale:.992}} transition={transition} onClick={e=>e.stopPropagation()}>
   {morph?<motion.div className="morph-content" initial={{opacity:0,y:8}} animate={{opacity:phase==='open'?1:0,y:phase==='open'?0:8}} exit={{opacity:0,y:5}} transition={{duration:present ? .28 : .14,ease:t.ease.inOut}}>{children}</motion.div>:children}
  </motion.section>
 </motion.div>;
}
