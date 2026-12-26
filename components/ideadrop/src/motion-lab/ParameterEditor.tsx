import {useState} from 'react';
import {sidebarRanges} from '../motion/sidebarSpring';
import {defaultMotion,type MotionConfig} from './plans';
import {EditorActions} from './EditorActions';
import {type Definition} from './contracts';
import './editorUX2.css';
import {EditorLevel} from './EditorLevel';
export function ParameterEditor({value,onChange,onCommit,single,setSingle,definition={id:'definition:M01-v2',motionKind:'M01',contractVersion:2}}:{definition?:Definition,value:MotionConfig,onChange:(m:MotionConfig)=>void,onCommit:()=>void,single:string,setSingle:(k:string)=>void}){
 const [mode,setMode]=useState('basic');
 const fields=value.mode==='physics'?[
  {key:'stiffness',label:'弹簧刚度',name:'运动力度',min:sidebarRanges.stiffness.min,max:700,step:1,help:'拉向目标的力度。调大通常更紧实，调小更松柔；实际快慢也受阻尼影响。'},
  {key:'damping',label:'阻尼',name:'回弹控制',min:4,max:70,step:1,help:'调大更稳、少回弹，但过大也会拖慢；调小更容易来回摆动。'},
  {key:'restDelta',label:'停止位移阈值',name:'尾段停止精度',min:.01,max:2,step:.01,help:'数值大可较早结束尾段，数值小更精细；还需满足停止速度条件。单位是0～1000投影进度，不是像素。'}
 ]:[{key:'durationMs',label:'真实时长',name:'动画时长',min:100,max:5000,step:10,help:'单位毫秒：1000毫秒=1秒。调大播放更久，调小播放更快；不等于右侧的观察倍率。'},
 {key:'bounce',label:'回弹程度',name:'回弹程度',min:0,max:.6,step:.01,help:'调大更有弹性，调小更平稳；0表示不回弹。'}];
 const visible=mode==='advanced'?fields:value.mode==='physics'?[]:fields;
 return <><EditorLevel mode={mode} onChange={setMode}/>{value.mode==='physics'&&<label>常用手感（会替换本次调整）<select aria-label="M01常用手感" value="" onChange={e=>{const presets=[[600,42],[120,28],[300,40],[300,10]],p=presets[Number(e.target.value)];if(p){setSingle('');onChange({mode:'physics',stiffness:p[0],damping:p[1],restDelta:.5});onCommit();}}}><option value="">当前自定义参数 · 选择预设</option>{['快速紧实','柔和缓慢','稳定少振荡','尾段观察'].map((name,index)=><option value={index} key={name}>{name}</option>)}</select></label>}<label>动画计算方式<select aria-label="运动模式" value={value.mode} onChange={e=>{setSingle('');onChange(e.target.value==='physics'?defaultMotion():{mode:'duration',durationMs:700,bounce:.2});onCommit();}}><option value="physics">弹簧运动（由力度和阻尼决定快慢）</option><option value="duration">指定用时（由时间和回弹决定）</option></select></label><details className="ux-technical-info"><summary>计算方式与参数说明</summary><p>物理弹簧没有独立时长，请使用手感预设或高级参数。切换计算方式使用相应起始参数；基础/高级切换不改参数。</p>{fields.map(f=><p key={f.key}><strong>{f.name}</strong>（{f.key}）：{f.help} 范围 {f.min}～{f.max}</p>)}</details>
 {mode==='advanced'&&<div className="lab-single" role="group" aria-label="单参数测试"><button aria-pressed={!single} onClick={()=>setSingle('')}>自由调整</button>{fields.map(f=><button key={f.key} aria-pressed={single===f.key} onClick={()=>setSingle(f.key)}>单测{f.label}</button>)}</div>}
 {visible.map(f=><label className="lab-slider" key={f.key}><span>{f.name}<output>{(value as unknown as Record<string,number>)[f.key]}{f.key==='durationMs'?' ms':''}</output></span><input className="ux-range" style={{background:`linear-gradient(to right,var(--lab-accent,#2563eb) 0%,var(--lab-accent,#2563eb) ${((Number((value as unknown as Record<string,number>)[f.key])-f.min)/(f.max-f.min))*100}%,var(--lab-track,#e5e7eb) ${((Number((value as unknown as Record<string,number>)[f.key])-f.min)/(f.max-f.min))*100}%,var(--lab-track,#e5e7eb) 100%)`}} type="range" aria-label={f.label} min={f.min} max={f.max} step={f.step} value={(value as unknown as Record<string,number>)[f.key]} disabled={mode==='advanced'&&!!single&&single!==f.key} onChange={e=>onChange({...value,[f.key]:Number(e.target.value)})} onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerUp={onCommit} onKeyUp={onCommit}/></label>)}<EditorActions definition={definition} value={value} onReset={()=>{setSingle('');onChange(value.mode==='physics'?defaultMotion():{mode:'duration',durationMs:700,bounce:.2});onCommit();}}/></>;
}
