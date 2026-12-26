import {useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {motionTokens as t} from '../motion.tokens';
import {SidebarSelection} from '../motion/SidebarSelection';
import {m03LabelAnimation} from '../motion/m03Production';
export default function SidebarItem({id,label,Icon,active,collapsed,onClick,space,count=0,reduced}:{id:string,label:string,Icon:any,active:boolean,collapsed:boolean,onClick:()=>void,space:string,count?:number,reduced:boolean}){
 const [tooltip,setTooltip]=useState(false),[hidden,setHidden]=useState(collapsed);
 useEffect(()=>{if(!collapsed)setHidden(false);},[collapsed]);
 return <div className="sidebar-item-wrap" onMouseLeave={()=>setTooltip(false)}><button className={'sidebar-item '+(active?'active':'')} aria-label={label} aria-current={active?'page':undefined} onClick={onClick} onFocus={()=>setTooltip(true)} onBlur={()=>setTooltip(false)} onMouseEnter={()=>setTooltip(true)}>
  {active&&<SidebarSelection space={space} reduced={reduced}/>}
  <span className="sidebar-icon"><Icon size={20}/></span>
  <motion.span className={'sidebar-label '+(hidden&&collapsed?'sr-only':'')} {...m03LabelAnimation(collapsed,reduced)} onAnimationComplete={()=>setHidden(collapsed)}>{label}</motion.span>
  {count>0&&<span className={'sidebar-badge '+(collapsed?'is-dot':'')} aria-label={count+' 项待处理'}>{!collapsed&&count}</span>}
 </button>{collapsed&&tooltip&&<motion.span className="sidebar-tooltip" role="tooltip" initial={{opacity:0,x:-4}} animate={{opacity:1,x:0}} transition={{duration:t.timing.tooltip,delay:t.timing.tooltipDelay/1000}}>{label}</motion.span>}</div>;
}
