import {useState} from 'react';
import {EditorLevel} from './EditorLevel';
import {CurvePicker} from './CurvePicker';
import {EditorActions} from './EditorActions';
import {defaultM07,m07Presets,validateM07,type M07Parameters} from './m07';
import {spring2D} from './motion2D';
export function M07Editor({value,onChange}:{value:M07Parameters,onChange:(p:M07Parameters)=>void}){
 const [mode,setMode]=useState('basic'),[error,setError]=useState('');
 function update(fn:(p:M07Parameters)=>void){try{const p=structuredClone(value);fn(p);onChange(validateM07(p));setError('');}catch(e){setError(String(e));}}
 function range(label:string,v:number,min:number,max:number,step:number,fn:(p:M07Parameters,n:number)=>void){return <label key={label}>{label} <output>{v}</output><input type="range" aria-label={label} min={min} max={max} step={step} value={v} onChange={e=>update(p=>fn(p,Number(e.target.value)))}/></label>;}
 return <section className="m07-settings"><EditorLevel mode={mode} onChange={setMode}/><div className="m07-stage-actions">{m07Presets().map(p=><button key={p.name} onClick={()=>onChange(p.parameters)}>{p.name.replace('[M07] ','')}</button>)}</div>
 {(['enter','exit','content']as const).map(key=>{const part=value[key],t=part.transition,title={enter:'弹窗进入',exit:'弹窗退出',content:'内容分组出现'}[key];return <fieldset key={key}><legend>{title}</legend>
 {t.mode==='tween'?range(title+'用时（毫秒）',t.durationMs,80,1500,10,(p,n)=>{if(p[key].transition.mode==='tween')p[key].transition.durationMs=n;}):<>{range(title+'弹性力度（刚度）',t.stiffness,60,600,1,(p,n)=>{if(p[key].transition.mode==='spring')p[key].transition.stiffness=n;})}{range(title+'回弹抑制（阻尼）',t.damping,10,70,1,(p,n)=>{if(p[key].transition.mode==='spring')p[key].transition.damping=n;})}<p>力度越大越紧实，阻尼越大越少回弹；物理弹簧没有固定用时。</p></>}
 {key!=='exit'&&range(title+'等待（毫秒）',t.delayMs,0,800,10,(p,n)=>{p[key].transition.delayMs=n;})}
 {range(title+'轻移距离（px）',key==='exit'?part.to.y:part.from.y,-40,60,1,(p,n)=>{p[key][key==='exit'?'to':'from'].y=n;})}
 {range(title+'起止大小倍率',key==='exit'?part.to.scale:part.from.scale,.8,1.1,.005,(p,n)=>{p[key][key==='exit'?'to':'from'].scale=n;})}
 {key==='enter'&&range('弹窗进入初始可见程度',part.from.opacity,0,1,.01,(p,n)=>{p.enter.from.opacity=n;})}
 {key==='content'&&range('四组内容间隔（毫秒）',part.stagger.eachMs,0,180,1,(p,n)=>{p.content.stagger.eachMs=n;})}
 {mode==='advanced'&&<>{key==='enter'&&range('弹窗打开最终大小倍率',part.to.scale,.8,1.1,.005,(p,n)=>{p.enter.to.scale=n;p.exit.from.scale=n;})}{key==='content'&&<label>内容出现顺序<select aria-label="内容出现顺序" value={part.stagger.order} onChange={e=>update(p=>{p.content.stagger.order=e.target.value as 'forward'|'reverse';})}><option value="forward">从标题到操作</option><option value="reverse">从操作到标题</option></select></label>}<CurvePicker value={t.mode==='tween'?t.ease:null} advanced onAdvanced={()=>setMode('advanced')} springTransition={t.mode==='spring'?t:undefined} onSpring={()=>update(p=>{p[key].transition={...spring2D(),delayMs:t.delayMs};})} onChange={ease=>update(p=>{p[key].transition={mode:'tween',durationMs:t.mode==='tween'?t.durationMs:400,delayMs:t.delayMs,ease};})}/>
 {t.mode==='spring'&&<>{range(title+'运动质量',t.mass,.2,3,.1,(p,n)=>{if(p[key].transition.mode==='spring')p[key].transition.mass=n;})}{range(title+'停止进度阈值',t.restProgress,.0001,.01,.0001,(p,n)=>{if(p[key].transition.mode==='spring')p[key].transition.restProgress=n;})}{range(title+'停止速度阈值',t.restSpeed,.001,.1,.001,(p,n)=>{if(p[key].transition.mode==='spring')p[key].transition.restSpeed=n;})}</>}
 <p>打开最终位置为0、透明度为1，退出起点大小与打开终点相同；关闭透明度为0。退出不设等待，四组内容保留固定分组。</p></>}
 </fieldset>;})}
 <fieldset><legend>背景遮罩</legend>{range('遮罩深浅',value.scrim.opacity,0,.8,.01,(p,n)=>{p.scrim.opacity=n;})}{range('遮罩进入用时（毫秒）',value.scrim.enterMs,80,1500,10,(p,n)=>{p.scrim.enterMs=n;})}{range('遮罩退出用时（毫秒）',value.scrim.exitMs,80,1500,10,(p,n)=>{p.scrim.exitMs=n;})}<p>关闭后立即释放鼠标；遮罩与内容全部结束后统一移除，不会遗留透明层。</p></fieldset>
 {error&&<p role="alert">{error}</p>}<EditorActions definition={{id:'definition:M07-v1',motionKind:'M07',contractVersion:1}} value={value} onReset={()=>onChange(defaultM07())}/>
 </section>;
}
