import {useEffect,useRef,useState} from 'react';
import {compile2D} from './motion2DEngine';
import {canonical} from './model';
import type {Motion2D} from './motion2D';
type Lane='A'|'B';
// 只有二维观察时钟；不接管业务导航或原生产动画。
export function use2DPlayback(configs:Record<Lane,Motion2D>,rate:number,reduced:boolean){
 const [initial]=useState(()=>({A:compile2D(configs.A),B:compile2D(configs.B)}));
 const compiled={A:useRef(initial.A),B:useRef(initial.B)};
 const state=useRef({A:{time:compiled.A.current.duration,active:false},B:{time:compiled.B.current.duration,active:false},paused:false}),frame=useRef(0),last=useRef(0),speed=useRef(rate),reduce=useRef(reduced);
 const [tick,setTick]=useState(0);speed.current=rate;reduce.current=reduced;
 const publish=()=>setTick(v=>v+1);
 function wake(){if(!frame.current){last.current=0;frame.current=requestAnimationFrame(advance);}}
 function advance(now:number){frame.current=0;const dt=last.current?now-last.current:0;last.current=now;const s=state.current;for(const lane of ['A','B']as const)if(s[lane].active&&!s.paused){s[lane].time=reduce.current?compiled[lane].current.duration:Math.min(compiled[lane].current.duration,s[lane].time+dt*speed.current);s[lane].active=s[lane].time<compiled[lane].current.duration;}publish();if(!s.paused&&(s.A.active||s.B.active))frame.current=requestAnimationFrame(advance);}
 function pause(){state.current.paused=true;cancelAnimationFrame(frame.current);frame.current=0;publish();}
 function play(lanes:Lane[]=['A','B']){if(state.current.paused)for(const lane of ['A','B']as const)if(!lanes.includes(lane))state.current[lane].active=false;for(const lane of lanes){const run=compile2D(configs[lane]);compiled[lane].current=run;state.current[lane]={time:reduce.current?run.duration:0,active:!reduce.current};}state.current.paused=false;publish();wake();}
 function resume(){state.current.paused=false;publish();wake();}
 function step(delta:number){pause();for(const lane of ['A','B']as const){const r=state.current[lane];r.time=Math.max(0,Math.min(compiled[lane].current.duration,r.time+delta));r.active=r.time<compiled[lane].current.duration;}publish();}
 const signatures={A:canonical(configs.A),B:canonical(configs.B)};
 useEffect(()=>{for(const lane of ['A','B']as const){const run=compile2D(configs[lane]);compiled[lane].current=run;state.current[lane].time=reduce.current?run.duration:Math.min(state.current[lane].time,run.duration);if(reduce.current)state.current[lane].active=false;}publish();},[signatures.A,signatures.B]);
 useEffect(()=>{if(reduced){for(const lane of ['A','B']as const){state.current[lane].time=compiled[lane].current.duration;state.current[lane].active=false;}publish();}},[reduced]);
 useEffect(()=>{const hide=()=>{if(document.hidden)pause();};document.addEventListener('visibilitychange',hide);return()=>{cancelAnimationFrame(frame.current);document.removeEventListener('visibilitychange',hide);};},[]);
 function reset(){cancelAnimationFrame(frame.current);frame.current=0;state.current.paused=false;for(const lane of ['A','B']as const)state.current[lane]={time:compiled[lane].current.duration,active:false};publish();}
 return {play,pause,resume,step,reset,tick,paused:state.current.paused,busy:state.current.A.active||state.current.B.active,lanes:{A:{...state.current.A,run:compiled.A.current},B:{...state.current.B,run:compiled.B.current}}};
}
