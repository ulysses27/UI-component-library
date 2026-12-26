import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from 'react';
import {AnimatePresence,motion,MotionConfig} from 'framer-motion';
import {Home,Lightbulb,Folder,Paperclip,Calendar,Settings} from 'lucide-react';
import SidebarItem from '../sidebar/SidebarItem';
import {compileM03Interaction} from './m03Candidates';
import {style2D} from './motion2DEngine';
import {canonical} from './model';
import type {Motion2D} from './motion2D';
import './m03.css';

const allEntries=[['home','工作台',Home],['ideas','想法与笔记',Lightbulb],['projects','项目',Folder],['files','素材收件箱',Paperclip],['calendar','日历与时间线',Calendar],['settings','设置',Settings]] as const;
export function M03InteractionPreview({parameters,rate,reduced}:{parameters:Motion2D,rate:number,reduced:boolean}){
 const entries=allEntries.slice(0,parameters.stagger.count);
 const [open,setOpen]=useState(true),[busy,setBusy]=useState(false),[narrow,setNarrow]=useState(false),[drawer,setDrawer]=useState(false),[page,setPage]=useState('工作台');
 const [hover,setHover]=useState(-1),[focus,setFocus]=useState(-1),[dismissed,setDismissed]=useState(-1),[native,setNative]=useState(false);
 const [view,setView]=useState(()=>({width:240,frames:entries.map(()=>parameters.to)}));
 const current=useRef(view),animation=useRef(0),moving=useRef(false),speed=useRef(rate),reduce=useRef(reduced),opener=useRef<HTMLButtonElement>(null),nav=useRef<HTMLElement>(null);
 speed.current=rate;reduce.current=reduced;
 function publish(value:typeof view){current.current=value;setView(value);}
 function move(next:boolean){
  const wasMoving=moving.current;cancelAnimationFrame(animation.current);setOpen(next);setHover(-1);setFocus(-1);setDismissed(-1);
  const frames=entries.map((_,i)=>current.current.frames[i]??(next?parameters.from:parameters.to));
  const run=compileM03Interaction(parameters,frames,current.current.width,next,wasMoving);let last=0,time=0;moving.current=true;setBusy(true);
  function tick(now:number){if(last)time+=(now-last)*speed.current;last=now;const end=reduce.current||time>=run.duration;publish(run.at(end?run.duration:time));if(end){moving.current=false;animation.current=0;setBusy(false);}else animation.current=requestAnimationFrame(tick);}
  animation.current=requestAnimationFrame(tick);
 }
 const signature=canonical(parameters);
 useEffect(()=>{move(open);return()=>cancelAnimationFrame(animation.current);},[signature,reduced]);
 useEffect(()=>()=>cancelAnimationFrame(animation.current),[]);
 useEffect(()=>{if(drawer)nav.current?.querySelector<HTMLButtonElement>('button')?.focus();},[drawer]);
 function closeDrawer(){setDrawer(false);opener.current?.focus();}
 function trap(e:KeyboardEvent<HTMLElement>){if(e.key==='Escape'){e.preventDefault();closeDrawer();return;}if(e.key!=='Tab')return;const buttons=nav.current?.querySelectorAll<HTMLButtonElement>('button');if(!buttons?.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 const tooltipIndex=focus>=0?focus:hover,compact=!narrow&&!open;
 return <section className="m03-experience" role="region" aria-label="M03候选交互体验"><h2>M03 展开与提示体验</h2>
 <p>当前实验参数直接作用于真实 SidebarItem 的文字。先收起，再展开；移动途中可再次点击。图标固定，文字与侧栏空间配合变化。改参数后可点「重播展开」观察；下方三层预览保留原自动重播。</p>
 <div className="g2d-toolbar"><button aria-pressed={!narrow} onClick={()=>{setNarrow(false);setDrawer(false);}}>桌面演练</button><button aria-pressed={narrow} onClick={()=>{setNarrow(true);setDrawer(false);}}>窄屏演练</button>{!narrow&&<><button aria-expanded={open} onClick={()=>move(!open)}>{open?'收起体验侧栏':'展开体验侧栏'}</button><button onClick={()=>{cancelAnimationFrame(animation.current);moving.current=false;publish({width:64,frames:entries.map(()=>parameters.from)});move(true);}}>重播展开</button></>}</div>
 <label className="g2d-check"><input type="checkbox" checked={native} onChange={e=>setNative(e.target.checked)}/>对照生产原提示（退出会直接消失）</label>
 <MotionConfig reducedMotion={reduced?'always':'never'}><div className="m03-scene" data-narrow={narrow} data-native-tooltip={native} data-open={open} data-busy={busy} data-reduced={reduced}>
 {narrow&&<button ref={opener} aria-expanded={drawer} onClick={()=>setDrawer(true)}>打开体验抽屉</button>}
 {narrow&&drawer&&<button className="m03-backdrop" aria-label="关闭体验抽屉遮罩" onClick={closeDrawer}/>}
 <nav ref={nav} aria-label={narrow?'体验抽屉导航':'体验侧栏导航'} aria-hidden={narrow&&!drawer} {...(narrow&&!drawer?{inert:''}as any:{})} onKeyDown={narrow?trap:undefined} className={'m03-live-sidebar modular-sidebar '+(narrow?'m03-drawer':'')} style={{width:narrow?240:view.width,transform:narrow&&!drawer?'translateX(-260px)':'none'}} data-m03-width={view.width}>
 <div className="m03-nav-heading" aria-hidden="true">{(open||narrow)?'我的工作台':'·'}</div>
 {entries.map(([id,label,Icon],index)=>{const frame=narrow?parameters.to:view.frames[index]??parameters.from,s=style2D(frame),show=compact&&tooltipIndex===index&&dismissed!==index&&!native;
  return <div key={id} className={'m03-live-row '+(page===label?'is-selected':'')} data-m03-frame={JSON.stringify(frame)} onMouseEnter={()=>{setHover(index);setDismissed(-1);}} onMouseLeave={()=>setHover(-1)} onFocus={()=>{setFocus(index);setDismissed(-1);}} onBlur={()=>setFocus(-1)} onKeyDown={e=>{if(e.key==='Escape'){setDismissed(index);if(!narrow)e.stopPropagation();}}} style={{'--m03-transform':s.transform,'--m03-opacity':s.opacity,'--m03-blur':s.filter,'--m03-radius':s.borderRadius,'--m03-shadow':s.boxShadow} as CSSProperties}>
   <SidebarItem id={'m03-'+id} label={label} Icon={Icon} active={false} collapsed={compact} onClick={()=>{setPage(label);if(narrow)closeDrawer();}} space="m03-candidate-only" reduced={true}/>
   <AnimatePresence>{show&&<motion.span key="tooltip" className="m03-candidate-tooltip" role="tooltip" initial={{opacity:0,x:-4}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-4,transition:{duration:reduced?0:.24,delay:0,ease:[.45,0,.2,1]}}} transition={{duration:reduced?0:.24,delay:focus===index?0:.26,ease:[.45,0,.2,1]}}>{label}</motion.span>}</AnimatePresence>
  </div>;
 })}
 {narrow&&<button className="m03-close-drawer" onClick={closeDrawer}>关闭体验抽屉</button>}
 </nav><div className="m03-content"><span>隔离体验页面</span><h3>体验页面：{page}</h3><p>这里不会跳转正式项目，也不会写业务数据。</p><p aria-live="polite">{busy?'文字与宽度过渡中':open?'已展开':'已收起'}</p></div></div></MotionConfig>
 <details><summary>这块体验能验证什么？</summary><p>标签来自真实 SidebarItem；尺寸为240/64px、行高40px、图标20px，文字与图标间距12px。标签与上方编辑器、三层预览共用G2D参数和计算器；反向从当前画面接续，但不继承原生速度。</p><p>宽度仅为460ms原布局节奏的演练，不改M02。候选提示使用实验外壳：悬停等待260ms、进入/退出240ms；键盘焦点立即开始。Tooltip设置暂未进入G2D标签合同，不保存到标签修订；三套标签均采用此提示提案。勾选对照可观察未修改的生产原提示。</p><p>窄屏为隔离抽屉演练，保留原组件按钮；不是完整生产Sidebar、路由或Electron验收。应用内主动减少动态时立即到终点，Windows系统设置不改变项目动画。</p></details>
 </section>;
}
