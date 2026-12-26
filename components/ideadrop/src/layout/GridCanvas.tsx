import {useEffect,useRef,useState,type ReactNode} from 'react';
import {DndContext,useDraggable,useDroppable} from '@dnd-kit/core';
import {motion,useSpring} from 'framer-motion';
import {MoreHorizontal,Grip} from 'lucide-react';
import {columnsFor,packLayout} from './model.mjs';
import {useLayout,type LayoutItem} from './LayoutProvider';
import {useBentoDrag} from './dnd/useBentoDrag';
import {motionTokens as t} from '../motion.tokens';
import {useMotionPreference} from '../motion/useMotionPreference';
export type ModuleDefinition={id:string,title:string,content:ReactNode};
function ModuleCard({item,definition,position,drag,active,rejected,index,count,onKeyDown,onMove,onResize,reduced}:{item:LayoutItem,definition:ModuleDefinition,position:any,drag:any,active:string|null,rejected:boolean,index:number,count:number,onKeyDown:any,onMove:any,onResize:any,reduced:boolean}){
 const {attributes,listeners,setNodeRef,transform}=useDraggable({id:item.id});
 const {setNodeRef:setDrop}=useDroppable({id:item.id});
 const x=useSpring(0,t.spring.follow),y=useSpring(0,t.spring.follow);const moving=active===item.id,dragging=moving&&drag.phase==='dragging',settling=moving&&drag.phase!=='dragging';
 const [layoutEnabled,setLayoutEnabled]=useState(true);
 useEffect(()=>{if(moving){setLayoutEnabled(false);return;}const frame=requestAnimationFrame(()=>setLayoutEnabled(true));return()=>cancelAnimationFrame(frame);},[moving]);
 useEffect(()=>{x.set(moving?(settling?drag.settleOffset.x:transform?.x||0):0);y.set(moving?(settling?drag.settleOffset.y:transform?.y||0):0);},[transform?.x,transform?.y,moving,settling,drag.settleOffset.x,drag.settleOffset.y]);
 const [menu,setMenu]=useState(false);
 const isControl=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('button,input,textarea,select,a,[contenteditable="true"],iframe,canvas');
 return <motion.article ref={node=>{setNodeRef(node);setDrop(node);}} {...attributes} tabIndex={0} aria-label={definition.title+' 模块'} aria-grabbed={dragging} data-module-id={item.id} data-order={index} data-size={item.size} data-drag-phase={moving?drag.phase:'idle'} className={'bento-card '+(dragging?'is-dragging':'')+(settling?' is-settling':'')}
  layout={layoutEnabled?'position':false} transition={{layout:reduced?{duration:0}:{duration:t.timing.shift,ease:t.ease.out}}}
  animate={{scale:dragging?1.02:1}}
  style={{gridColumn:`${position.x+1} / span ${position.w}`,gridRow:`${position.y+1} / span ${position.h}`,x:moving?x:0,y:moving?y:0,zIndex:moving?30:menu?25:1,opacity:active&&!moving?(drag.hovered===item.id?t.opacity.target:t.opacity.other):1}}
  onMouseDown={e=>{if(!isControl(e.target))listeners?.onMouseDown?.(e);}} onTouchStart={e=>{if(!isControl(e.target))listeners?.onTouchStart?.(e);}} onKeyDown={e=>onKeyDown(e,item.id)} onContextMenu={e=>{if(active)e.preventDefault();}}>
  <motion.div className="module-shell" animate={{x:rejected?[0,-6,4,0]:0}} transition={{duration:reduced?0:t.timing.reject}}>
   <div className="module-heading"><span className="module-grip" aria-hidden="true"><Grip size={14}/></span><h2>{definition.title}</h2><button className="icon module-menu-button" aria-label={definition.title+' 模块菜单'} aria-expanded={menu} onClick={()=>setMenu(!menu)}><MoreHorizontal size={17}/></button></div>
   {menu&&<div className="module-menu"><label>移动到<select aria-label={'移动 '+definition.title+' 到'} value={index} onChange={e=>{onMove(item.id,Number(e.target.value));setMenu(false);}}>{Array.from({length:count},(_,i)=><option value={i} key={i}>第 {i+1} 位</option>)}</select></label><label>模块尺寸<select aria-label={definition.title+' 尺寸'} value={item.size} onChange={e=>{onResize(item.id,e.target.value);setMenu(false);}}>{item.allowedSizes.map(size=><option key={size}>{size}</option>)}</select></label><button className="subtle" onClick={()=>setMenu(false)}>完成</button></div>}
   <div className="module-body">{definition.content}</div>
  </motion.div>
 </motion.article>;
}
export default function GridCanvas({modules,route,reduced=false}:{modules:ModuleDefinition[],route:string,reduced?:boolean}){
 const {layout,error,move,resize,reset}=useLayout(),root=useRef<HTMLDivElement>(null);const [columns,setColumns]=useState(()=>columnsFor(innerWidth));const reduce=useMotionPreference(reduced);
 useEffect(()=>{const fn=()=>setColumns(columnsFor(innerWidth));window.addEventListener('resize',fn);return()=>window.removeEventListener('resize',fn);},[]);
 const drag=useBentoDrag(columns,root,route,reduce),preview=packLayout(drag.preview||layout.items,columns),original=packLayout(drag.before.length?drag.before:layout.items,columns);
 return <section className="modular-workspace"><div className="bento-toolbar"><p>长按模块空白处或拖动柄调整位置，也可使用模块菜单。</p><button className="subtle" onClick={reset}>恢复默认布局</button></div>{error&&<div className="error-banner">{error}</div>}<div className="sr-only" aria-live="polite">{drag.announcement}</div>
  <DndContext sensors={drag.sensors} onDragStart={drag.onStart} onDragMove={drag.onMove} onDragEnd={drag.onEnd} onDragCancel={drag.onCancel} autoScroll={false} accessibility={{screenReaderInstructions:{draggable:'空格拿起，方向键移动，空格放下，Esc取消。'}}}>
   <div ref={root} className="bento-grid" data-columns={columns} style={{gridTemplateColumns:`repeat(${columns},minmax(0,1fr))`}}>
    {modules.map(def=>{const item=layout.items.find(i=>i.id===def.id);if(!item)return null;const index=layout.items.findIndex(i=>i.id===def.id);return <ModuleCard key={def.id} item={item} definition={def} position={drag.active===def.id?original[def.id]:preview[def.id]} drag={drag} active={drag.active} rejected={drag.rejected===def.id} index={index} count={layout.items.length} onKeyDown={drag.keyDown} onMove={move} onResize={resize} reduced={reduce}/>;})}
    {drag.active&&preview[drag.active]&&<motion.div className="bento-ghost" aria-hidden="true" initial={{opacity:0}} animate={{opacity:t.opacity.ghost}} transition={{duration:t.timing.ghost}} style={{gridColumn:`${preview[drag.active].x+1} / span ${preview[drag.active].w}`,gridRow:`${preview[drag.active].y+1} / span ${preview[drag.active].h}`}}/>}
   </div>
  </DndContext>
 </section>;
}
