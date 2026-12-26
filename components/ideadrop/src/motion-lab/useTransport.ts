import {useEffect,useRef,useState} from 'react';
import {useMotionValue} from 'framer-motion';
import {makeTrajectory} from './timeline';
import {defaultMotion,type MotionConfig} from './plans';
type Lane='A'|'B';
type Run={trajectory:ReturnType<typeof makeTrajectory>,time:number,active:boolean,target:number,from:number};
type Request={lanes:Lane[],configs:Record<Lane,MotionConfig>,target:number,common:boolean};
export function useTransport(rate:number,reduced:boolean){
 const offsets={A:useMotionValue(0),B:useMotionValue(0)};
 const initial=()=>({trajectory:makeTrajectory(defaultMotion()),time:0,active:false,target:0,from:0});
 const [initialRuns]=useState<Record<Lane,Run>>(()=>({A:initial(),B:initial()}));
 const runs=useRef(initialRuns),pending=useRef<Request|null>(null),rateRef=useRef(rate),reducedRef=useRef(reduced),pauseRef=useRef(false),frame=useRef(0),last=useRef(0);
 const [snapshot,setSnapshot]=useState({A:{time:0,duration:0,target:0},B:{time:0,duration:0,target:0},paused:false,busy:false,queued:false,run:0});
 rateRef.current=rate;reducedRef.current=reduced;
 const publish=()=>setSnapshot(s=>({A:{time:runs.current.A.time,duration:runs.current.A.trajectory.duration,target:runs.current.A.target},B:{time:runs.current.B.time,duration:runs.current.B.trajectory.duration,target:runs.current.B.target},paused:pauseRef.current,busy:Object.values(runs.current).some(r=>r.active),queued:!!pending.current,run:s.run}));
 const update=(lane:Lane)=>{const r=runs.current[lane];offsets[lane].set((r.trajectory.at(r.time)/1000-1)*(r.target-r.from)*42);};
 function begin(request:Request){
  const next=request.lanes.map(lane=>({lane,trajectory:makeTrajectory(request.configs[lane])}));
  pauseRef.current=false;
  for(const {lane,trajectory}of next){const old=runs.current[lane];runs.current[lane]={trajectory,time:reducedRef.current?trajectory.duration:0,active:!reducedRef.current,target:request.target,from:request.common?0:old.target};update(lane);}
  setSnapshot(s=>({...s,run:s.run+1}));publish();wake();
 }
 function wake(){if(!frame.current){last.current=0;frame.current=requestAnimationFrame(tick);}}
 function tick(now:number){
  frame.current=0;const dt=last.current?now-last.current:0;last.current=now;
  if(!pauseRef.current){for(const lane of ['A','B'] as const){const r=runs.current[lane];if(r.active){r.time=reducedRef.current?r.trajectory.duration:Math.min(r.trajectory.duration,r.time+dt*rateRef.current);r.active=r.time<r.trajectory.duration;update(lane);}}}
  const active=Object.values(runs.current).some(r=>r.active);
  if(!active&&pending.current){const request=pending.current;pending.current=null;begin(request);return;}
  publish();if(active&&!pauseRef.current)frame.current=requestAnimationFrame(tick);
 }
 function play(lanes:Lane[],configs:Record<Lane,MotionConfig>,target=8,common=true){const request={lanes,configs:structuredClone(configs),target,common};if(lanes.some(lane=>runs.current[lane].active)&&!pauseRef.current){pending.current=request;publish();return;}pending.current=null;begin(request);}
 function pause(){pauseRef.current=true;cancelAnimationFrame(frame.current);frame.current=0;publish();}
 function resume(){pauseRef.current=false;publish();wake();}
 function step(delta:number){pause();for(const lane of ['A','B'] as const){const r=runs.current[lane];r.time=Math.max(0,Math.min(r.trajectory.duration,r.time+delta));r.active=r.time<r.trajectory.duration;update(lane);}publish();}
 useEffect(()=>()=>{cancelAnimationFrame(frame.current);frame.current=0;},[]);
 useEffect(()=>{const hidden=()=>{if(document.hidden)pause();};document.addEventListener('visibilitychange',hidden);return()=>document.removeEventListener('visibilitychange',hidden);},[]);
 useEffect(()=>{if(reduced){pending.current=null;for(const lane of ['A','B']as const){const r=runs.current[lane];r.time=r.trajectory.duration;r.active=false;update(lane);}publish();}},[reduced]);
 return {offsets,snapshot,play,pause,resume,step};
}
