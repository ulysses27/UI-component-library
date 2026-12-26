import {useCallback,useEffect,useRef,useState} from 'react';
import {MouseSensor,TouchSensor,useSensor,useSensors,type DragStartEvent,type DragMoveEvent} from '@dnd-kit/core';
import {acceptDrop,insertAt,packLayout,edgeScrollSpeed} from '../model.mjs';
import {useLayout,type LayoutItem} from '../LayoutProvider';
import {motionTokens as t} from '../../motion.tokens';

export function useBentoDrag(columns:number,container:React.RefObject<HTMLDivElement>,route:string,reduced=false){
 const {layout,move}=useLayout();const [active,setActive]=useState<string|null>(null),[preview,setPreview]=useState<LayoutItem[]|null>(null),[rejected,setRejected]=useState(''),[announcement,setAnnouncement]=useState('');
 const [hovered,setHovered]=useState<string|null>(null);
 const [phase,setPhase]=useState('idle'),[settleOffset,setSettleOffset]=useState({x:0,y:0}),settleTimer=useRef<any>(null);
 const before=useRef<LayoutItem[]>([]),pending=useRef<LayoutItem[]>([]),valid=useRef(false),pointer=useRef({x:0,y:0}),start=useRef({x:0,y:0}),keyboard=useRef(false),current=useRef<string|null>(null),rejectTimer=useRef<any>(null);
 const sensors=useSensors(useSensor(MouseSensor,{activationConstraint:{delay:t.hold.mouse,tolerance:t.hold.tolerance}}),useSensor(TouchSensor,{activationConstraint:{delay:t.hold.touch,tolerance:t.hold.tolerance}}));
 const focus=(id:string)=>requestAnimationFrame(()=>container.current?.querySelector<HTMLElement>(`[data-module-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true}));
 const begin=(id:string)=>{clearTimeout(settleTimer.current);before.current=layout.items.slice();pending.current=layout.items.slice();setPreview(layout.items.slice());current.current=id;valid.current=true;setPhase('dragging');setActive(id);setAnnouncement('已拿起模块，方向键移动，空格放下，Esc取消');navigator.vibrate?.(8);};
 const cancel=useCallback(()=>{clearTimeout(settleTimer.current);const id=current.current;current.current=null;setActive(null);setPhase('idle');setHovered(null);setPreview(null);keyboard.current=false;if(id)focus(id);},[]);
 const finish=()=>{
  const id=current.current;if(!id||phase!=='dragging')return;const index=pending.current.findIndex(i=>i.id===id),accepted=valid.current;
  if(accepted){move(id,index);setAnnouncement(`模块已移动到第 ${index+1} 位`);}
  const complete=()=>{if(!accepted){setRejected(id);setAnnouncement('此处不能放置，已返回原位');clearTimeout(rejectTimer.current);rejectTimer.current=setTimeout(()=>setRejected(''),t.timing.reject*1000);}cancel();};
  if(reduced){complete();return;}
  const original=packLayout(before.current,columns)[id],destination=accepted?packLayout(pending.current,columns)[id]:original,rect=container.current?.getBoundingClientRect();
  const cellWidth=((rect?.width||0)-t.geometry.gap*(columns-1))/columns;
  setSettleOffset({x:(destination.x-original.x)*(cellWidth+t.geometry.gap),y:(destination.y-original.y)*(t.geometry.row+t.geometry.gap)});setPhase(accepted?'settling':'returning');
  settleTimer.current=setTimeout(complete,t.timing.settle*1000);
 };
 const onStart=(e:DragStartEvent)=>{if(current.current)return;keyboard.current=false;const event=e.activatorEvent as MouseEvent|TouchEvent;const point='touches'in event?event.touches[0]:event;start.current={x:point.clientX,y:point.clientY};pointer.current=start.current;begin(String(e.active.id));};
 const onMove=(e:DragMoveEvent)=>{
  const id=current.current,el=container.current;if(!id||!el||phase!=='dragging')return;const p={x:start.current.x+e.delta.x,y:start.current.y+e.delta.y};pointer.current=p;
  const rect=el.getBoundingClientRect();if(p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom){valid.current=false;return;}
  const all=packLayout(pending.current,columns),cellW=(rect.width-t.geometry.gap*(columns-1))/columns;
  const x=Math.max(0,Math.floor((p.x-rect.left)/(cellW+t.geometry.gap))),y=Math.max(0,Math.floor((p.y-rect.top)/(t.geometry.row+t.geometry.gap)));
  const hit=pending.current.find(i=>{const c=all[i.id];return x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h;});
  if(hit){setHovered(hit.id===id?null:hit.id);valid.current=true;if(hit.id===id)return;const index=pending.current.findIndex(i=>i.id===hit.id);pending.current=insertAt(pending.current,id,index);setPreview(pending.current);setAnnouncement(`模块将插入第 ${index+1} 位`);return;}
  setHovered(null);const size=all[id];let free=true;for(const [other,c]of Object.entries(all) as [string,any][])if(other!==id&&x<c.x+c.w&&x+size.w>c.x&&y<c.y+c.h&&y+size.h>c.y)free=false;
  valid.current=acceptDrop(size,{kind:'hole',w:free?columns-x:0,h:free?size.h:0});
  if(valid.current){pending.current=insertAt(pending.current,id,pending.current.length-1);setPreview(pending.current);}
 };
 const keyDown=(e:React.KeyboardEvent,id:string)=>{
  if(e.target!==e.currentTarget)return;
  if(e.code==='Space'){e.preventDefault();e.stopPropagation();if(!current.current){keyboard.current=true;begin(id);}else if(keyboard.current)finish();return;}
  if(!keyboard.current||current.current!==id||phase!=='dragging')return;
  if(e.key==='Escape'){e.preventDefault();cancel();return;}
  const delta:{[key:string]:number}={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns};
  if(delta[e.key]){e.preventDefault();const index=Math.max(0,Math.min(pending.current.length-1,pending.current.findIndex(i=>i.id===id)+delta[e.key]));pending.current=insertAt(pending.current,id,index);setPreview(pending.current);setAnnouncement(`模块将插入第 ${index+1} 位`);}
 };
 useEffect(()=>{cancel();},[route,columns]);
 useEffect(()=>{if(!active)return;document.body.classList.add('bento-dragging');const stop=(e:WheelEvent)=>e.preventDefault();window.addEventListener('wheel',stop,{passive:false});let frame=0;
  const tick=()=>{if(!keyboard.current&&phase==='dragging'){const speed=edgeScrollSpeed(pointer.current.y,innerHeight,t.geometry.edge,t.geometry.maxScroll);if(speed)window.scrollBy(0,speed);}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')cancel();};window.addEventListener('keydown',escape);
  return()=>{document.body.classList.remove('bento-dragging');window.removeEventListener('wheel',stop);window.removeEventListener('keydown',escape);cancelAnimationFrame(frame);};
 },[active,phase]);
 useEffect(()=>()=>{clearTimeout(rejectTimer.current);clearTimeout(settleTimer.current);},[]);
 return {active,phase,settleOffset,hovered,preview,before:before.current,rejected,announcement,sensors,onStart,onMove,onEnd:finish,onCancel:cancel,keyDown};
}
