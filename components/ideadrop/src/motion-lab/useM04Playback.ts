import {useEffect,useRef,useState} from 'react';import {closedM04,compileM04,type M04Parameters} from './m04';import {canonical} from './model';
type Lane='A'|'B';
export function useM04Playback(parameters:Record<Lane,M04Parameters>,rate:number){
 const config=useRef(parameters),speed=useRef(rate);config.current=parameters;speed.current=rate;
 const [initial]=useState(()=>Object.fromEntries((['A','B']as const).map(k=>{const f=closedM04(parameters[k]),run=compileM04(parameters[k],false,true,f);return [k,{run,time:run.duration,active:false,open:false,expanded:true}];})) as Record<Lane,{run:ReturnType<typeof compileM04>,time:number,active:boolean,open:boolean,expanded:boolean}>);
 const lanes=useRef(initial),raf=useRef(0),last=useRef(0),paused=useRef(false),listeners=useRef(new Set<()=>void>()),[,publish]=useState(0);
 function draw(){for(const f of listeners.current)f();}
 function update(){draw();publish(n=>n+1);}function cancel(){cancelAnimationFrame(raf.current);raf.current=0;last.current=0;}
 function tick(now:number){raf.current=0;const dt=last.current?now-last.current:0;last.current=now;for(const k of ['A','B']as const){const r=lanes.current[k];if(r.active&&!paused.current){r.time=Math.min(r.run.duration,r.time+dt*speed.current);r.active=r.time<r.run.duration;}}draw();if(!paused.current&&Object.values(lanes.current).some(r=>r.active))raf.current=requestAnimationFrame(tick);else publish(n=>n+1);}
 function wake(){if(!raf.current){last.current=0;raf.current=requestAnimationFrame(tick);}}
 function play(open:boolean,chosen:Lane[]=['A','B']){for(const k of chosen){const r=lanes.current[k],frame=r.run.at(r.time);r.run=compileM04(config.current[k],open,r.expanded,frame);r.time=0;r.open=open;r.active=true;}paused.current=false;update();wake();}
 function pause(){paused.current=true;cancel();update();}function resume(){paused.current=false;update();wake();}
 function step(delta:number){pause();for(const r of Object.values(lanes.current)){r.time=Math.max(0,Math.min(r.run.duration,r.time+delta));r.active=r.time<r.run.duration;}update();}
 function resize(){for(const k of ['A','B']as const){const r=lanes.current[k],frame=r.run.at(r.time);r.expanded=!r.expanded;r.run=compileM04(config.current[k],r.open,r.expanded,frame);r.time=0;r.active=true;}paused.current=false;update();wake();}
 function reset(){cancel();paused.current=false;for(const k of ['A','B']as const){const f=closedM04(config.current[k]),run=compileM04(config.current[k],false,true,f);lanes.current[k]={run,time:run.duration,active:false,open:false,expanded:true};}update();}
 const signature=canonical(parameters);useEffect(()=>{const timer=setTimeout(()=>{if(paused.current)return;for(const k of ['A','B']as const){const r=lanes.current[k];r.run=compileM04(config.current[k],r.open,r.expanded,r.run.at(r.time));r.time=0;r.active=true;}update();wake();},180);return()=>clearTimeout(timer);},[signature]);
 useEffect(()=>()=>cancel(),[]);
 return {lanes:lanes.current,paused:paused.current,busy:Object.values(lanes.current).some(r=>r.active),play,pause,resume,step,resize,reset,subscribe:(f:()=>void)=>{listeners.current.add(f);return()=>{listeners.current.delete(f);};}};
}
