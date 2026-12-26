import {useEffect,useRef,useMemo} from 'react';
import {useSpring} from 'framer-motion';
import {compileNative,type NativeParameters} from './nativeMotion';
import {packLayout,edgeScrollSpeed} from '../layout/model.mjs';
export type NativeCommand={action:'play'|'pause'|'resume'|'reset'|'step',stamp:number};
const identity={x:0,y:0};
export function NativePreview({parameters,command,rate,open,variant,layer,label,onOpen,onVariant,onPoint}:{parameters:NativeParameters,command:NativeCommand,rate:number,open:boolean,variant:string,layer:string,label:string,onOpen?:(open:boolean)=>void,onVariant?:(variant:string)=>void,onPoint?:(x:number,y:number)=>void}){
 const root=useRef<HTMLDivElement>(null),clock=useRef({time:0,start:0,active:false,rate:1}),pointer=useRef({active:false,start:identity,offset:identity,y:0,edge:false});
 const a=parameters.adapter,v=parameters.values,compiled=useMemo(()=>compileNative(parameters),[parameters]);
 const followX=useSpring(0,{stiffness:Number(v.stiffness)||520,damping:Number(v.damping)||42,mass:Number(v.mass)||.7}),followY=useSpring(0,{stiffness:Number(v.stiffness)||520,damping:Number(v.damping)||42,mass:Number(v.mass)||.7});
 useEffect(()=>{if(a!=='M10')return;const draw=()=>{const el=root.current?.querySelector<HTMLElement>('[data-native-panel]');if(el&&pointer.current.active)el.style.transform=`translate(${followX.get()}px,${followY.get()}px) scale(${Number(v.liftScale)})`;};const x=followX.on('change',draw),y=followY.on('change',draw);return()=>{x();y();};},[a,parameters]);
 useEffect(()=>{if(!root.current)return;const host=root.current!;const panel=host.querySelector<HTMLElement>('[data-native-panel]')!,content=host.querySelector<HTMLElement>('[data-native-content]')!,eye=host.querySelector<HTMLElement>('[data-native-eyes]')!,spinner=host.querySelector<HTMLElement>('[data-native-spinner]')!,check=host.querySelector<SVGPathElement>('[data-native-check]')!,checkWrap=host.querySelector<HTMLElement>('[data-check-wrap]')!,out=host.querySelector('output')!,tiles=[...host.querySelectorAll<HTMLElement>('[data-native-tile]')];
  host.dataset.action=command.action;const duration=compiled.duration,c=clock.current,now=performance.now();if(c.active)c.time=Math.min(duration,c.time+(now-c.start)*c.rate);c.start=now;c.rate=rate;
  if(command.action==='play'){c.time=0;c.start=command.stamp;c.active=true;}else if(command.action==='pause')c.active=false;else if(command.action==='reset'){c.time=0;c.active=false;pointer.current.active=false;followX.jump(0);followY.jump(0);}else if(command.action==='step'){c.time=Math.min(duration,c.time+1000/60);c.active=false;}else {c.active=true;c.start=command.stamp;}
  // 形变只在开始时实测一次；逐帧只写样式，不交替读写布局。
  const target=host.querySelector<HTMLElement>('[data-morph-target]')!,trigger=host.querySelector<HTMLElement>('[data-morph-trigger]')!,h=host.getBoundingClientRect(),tr=trigger.getBoundingClientRect(),ta=target.getBoundingClientRect();
  const origin={left:tr.left-h.left,top:tr.top-h.top,width:tr.width,height:tr.height},end={left:ta.left-h.left,top:ta.top-h.top,width:ta.width,height:ta.height};
  let raf=0,lastLabel=-1000;
  function draw(ms:number){const f=compiled.at(ms,open,variant);host.dataset.time=String(ms);host.dataset.frame=JSON.stringify(f);Object.assign(panel.style,{transform:`translate(${f.x}px,${f.y}px) scale(${f.scale})`,opacity:String(f.opacity),width:f.width+'px',borderRadius:f.radius+'px',backgroundColor:f.background,color:f.ink,borderColor:f.border,boxShadow:f.shadow?`0 2px ${f.shadow}px #2563eb22`:'none'});content.style.opacity=String(f.content);content.style.transform=`translateY(${f.contentY}px)`;eye.style.transform=`scaleY(${f.eye})`;spinner.style.transform=`rotate(${f.rotation}deg)`;spinner.style.display=a==='M09'&&ms>=Number(v.durationMs)&&!f.check?'block':'none';checkWrap.style.display=a==='M09'&&f.check?'block':a==='M19'?'block':'none';check.style.strokeDasharray=String(v.dashLength??30);check.style.strokeDashoffset=String(f.dashOffset);if(a==='M19'){check.style.strokeDashoffset='0';checkWrap.style.opacity=String(f.check);checkWrap.style.transform=`scale(${f.scale})`;panel.style.transform='none';}
   if(a==='M05'){panel.style.width='50%';panel.style.transform=`translateX(${f.percentX}%)`;}
   if(a==='M08'){trigger.style.visibility=open&&ms>0||!open&&ms<Number(v.durationMs)?'hidden':'visible';const u=f.percentX/100,t=u;for(const key of ['left','top','width','height'] as const)panel.style[key]=origin[key]+(end[key]-origin[key])*t+'px';}
   if(a==='M11'){const items=['a','b','c','d'].map(id=>({id,size:'1x1'})),before=packLayout(items,2),after=packLayout([items[1],items[2],items[0],items[3]],2),t=f.x/196;tiles.forEach((el,i)=>{const id=items[i].id;el.style.transform=`translate(${(before[id].x+(after[id].x-before[id].x)*t)*100}px,${(before[id].y+(after[id].y-before[id].y)*t)*72}px)`;});panel.style.opacity='0';}
   if(a==='M12'){tiles.forEach((el,i)=>{el.style.opacity=String(i===0?1:i===1?f.target:f.other);el.style.transform=`translate(${i%2*100}px,${Math.floor(i/2)*72}px)`;});panel.style.background='#e8edf7';panel.style.opacity=String(f.ghost);}
   if(a==='M18'&&variant==='secondary'){panel.style.left='50%';panel.style.transform=`translate(-50%,${f.y}px)`;}else if(a!=='M08')panel.style.left='';
   if(a==='M24'){const circle=host.querySelector<SVGCircleElement>('[data-control-point]')!;circle.setAttribute('cx',String(20+Number(v.pointX)*160));circle.setAttribute('cy',String(100-Number(v.pointY)*60));}
   if(ms-lastLabel>=100||!c.active||ms===duration){out.textContent=Math.round(ms)+' / '+Math.round(duration)+'ms';lastLabel=ms;}
  }
  function tick(stamp:number){const ms=c.active?Math.max(0,Math.min(duration,c.time+(stamp-c.start)*rate)):c.time;if(!(a==='M10'&&pointer.current.active))draw(ms);if(c.active&&ms<duration)raf=requestAnimationFrame(tick);else{c.time=ms;c.active=false;}}
  tick(performance.now());return()=>cancelAnimationFrame(raf);
 },[parameters,command,rate,open,variant,layer]);
 useEffect(()=>{if(a!=='M14')return;let raf=0;const host=root.current!,scroll=host.querySelector<HTMLElement>('[data-edge-scroll]')!;let height=scroll.clientHeight;const observer=new ResizeObserver(()=>height=scroll.clientHeight);observer.observe(scroll);
  const running=command.action==='play'||command.action==='resume';
  function step(){raf=0;if(!running||!pointer.current.edge)return;const speed=edgeScrollSpeed(pointer.current.y,height,Number(v.edge),Number(v.maxPerFrame));if(speed){scroll.scrollTop+=speed;raf=requestAnimationFrame(step);}}
  function move(){if(!raf&&running)raf=requestAnimationFrame(step);}function leave(){pointer.current.edge=false;cancelAnimationFrame(raf);raf=0;}
  scroll.addEventListener('pointermove',move);scroll.addEventListener('pointerleave',leave);return()=>{cancelAnimationFrame(raf);observer.disconnect();scroll.removeEventListener('pointermove',move);scroll.removeEventListener('pointerleave',leave);};},[parameters,command]);
 function movePoint(e:React.PointerEvent<SVGSVGElement>){if(!e.buttons||!onPoint)return;const r=e.currentTarget.getBoundingClientRect();onPoint(Math.max(0,Math.min(1,((e.clientX-r.left)*200/r.width-20)/160)),Math.max(-2,Math.min(2,(140-(e.clientY-r.top)*280/r.height)/60)));}
 return <article className="native-lane"><h3>{label}</h3><div className={'native-stage native-'+a} data-native-stage={a} data-layer={layer} ref={root}>
 <div className="native-morph-target" data-morph-target/><button className="native-morph-trigger" data-morph-trigger onClick={()=>onOpen?.(!open)}>添加内容</button>
 <div className="native-preview-panel" data-native-panel tabIndex={0} aria-label={label+'交互对象'}
 onPointerEnter={()=>{if(a==='M16'){onVariant?.('primary');onOpen?.(true);}}} onPointerLeave={()=>{if(a==='M16')onOpen?.(false);}}
 onFocus={()=>{if(a==='M16'){onVariant?.('focus');onOpen?.(true);}}}
 onPointerDown={e=>{if(a==='M16'){onVariant?.('press');onOpen?.(true);}if(a==='M10'){e.currentTarget.setPointerCapture(e.pointerId);pointer.current={...pointer.current,active:true,start:{x:e.clientX,y:e.clientY}};followX.jump(0);followY.jump(0);}}}
 onPointerMove={e=>{if(a==='M10'&&pointer.current.active){followX.set(e.clientX-pointer.current.start.x);followY.set(e.clientY-pointer.current.start.y);}}}
 onPointerUp={()=>{if(a==='M16'){onVariant?.('primary');onOpen?.(true);}if(a==='M10'){pointer.current.active=false;followX.jump(0);followY.jump(0);onOpen?.(false);}}} onPointerCancel={()=>{pointer.current.active=false;followX.jump(0);followY.jump(0);onOpen?.(false);}}>
 <div data-native-content>{layer==='proxy'?'运动对象':a==='M02'?'☷　我的工作台':a==='M25'?'☰　左侧体验导航':a==='M08'?<>添加内容<h4>预览表单</h4><p>标题、说明与操作区域</p></>:a==='M20'?'':a==='M05'?'已选':a==='M09'?'保存修改':a==='M18'&&variant==='secondary'?'投放托盘':a==='M17'||a==='M23'?'显示选项':a==='M24'?'曲线卡片':'交互预览'}</div>
 <i className="native-spinner" data-native-spinner/><span data-check-wrap><svg width="24" height="24" viewBox="0 0 24 24"><path data-native-check d="M4 12l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2"/></svg></span><span className="native-eyes" data-native-eyes>●　●</span>
 </div>
 {(a==='M11'||a==='M12')&&<div className="native-grid">{['甲','乙','丙','丁'].map((v,i)=><button data-native-tile key={i} onClick={()=>onOpen?.(!open)}>{v}</button>)}</div>}
 {a==='M14'&&<div data-edge-scroll className="native-scroll" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();pointer.current.y=e.clientY-r.top;pointer.current.edge=true;}} onPointerLeave={()=>pointer.current.edge=false}>{Array.from({length:25},(_,i)=><p key={i}>隔离预览内容 {i+1}</p>)}</div>}
 {a==='M24'&&<svg className="native-curve" viewBox="0 -40 200 280" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);movePoint(e);}} onPointerMove={movePoint}><path d="M20 140 C90 100 120 30 180 20" fill="none" stroke="#b6c1d1"/><circle data-control-point r="7" fill="#2563eb"/></svg>}
 <output/>
 </div><p>{layer==='proxy'?'基础属性观察；布局和状态对象仍按本机制采样。':'交互模拟：隔离外壳、实测几何或指针，不是生产组件验收。'}</p></article>;
}
