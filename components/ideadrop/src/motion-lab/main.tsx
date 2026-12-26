import {AssetOverview} from './AssetOverview';
import {parameterName} from './uiText';
import {LabError} from './LabError';
import React,{useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {useMotionPreference} from '../motion/useMotionPreference';
import {defaultMotion,rates,type MotionConfig} from './plans';
import {Preview} from './Preview';
import {ParameterEditor} from './ParameterEditor';
import {PlanManager} from './PlanManager';
import {useTransport} from './useTransport';
import {CatalogManager} from './CatalogManager';
import {DesignEntry} from './DesignEntry';
import type {MotionOwner} from './modelV2';
import './catalog.css';
import '../style.css';
import '../modular.css';
import '../visual.css';
import './style.css';
import './toolTheme.css';
type Lane='A'|'B';
function Lab(){
 const [configs,setConfigs]=useState<Record<Lane,MotionConfig>>({A:defaultMotion(),B:defaultMotion()}),[editing,setEditing]=useState<Lane>('B'),[rate,setRate]=useState(1),[mode,setMode]=useState(2),[single,setSingle]=useState(''),[auto,setAuto]=useState(true),[error,setError]=useState('');
 const reduced=useMotionPreference(),transport=useTransport(rate,reduced),latest=useRef(configs);latest.current=configs;
 function play(lanes:Lane[]=['A','B'],target=8,common=true){try{setError('');transport.play(lanes,latest.current,target,common);}catch(e){setError(String(e));}}
 function edit(value:MotionConfig){const next={...latest.current,[editing]:value};latest.current=next;setConfigs(next);}
 function commit(){if(auto)play();}
 function choose(value:MotionConfig){setSingle('');edit(value);if(auto)play();}
 const compareKeys=Array.from(new Set([...Object.keys(configs.A),...Object.keys(configs.B)]));
 const text=(lane:Lane,key:string)=>String((configs[lane] as unknown as Record<string,unknown>)[key]??'不生效');
 const current=configs[editing];
 return <div className="app motion-lab"><header className="lab-header"><div><span className="lab-eyebrow">本机动效设计 · 快速试调</span><h1>动效设计工作台</h1></div><span className="lab-safety">实验与正式项目隔离</span></header>
 <div className="lab-body"><section className="lab-controls"><h2>M01 · 侧栏选中块滑动</h2><div className="lab-single" role="group" aria-label="调整哪一侧">{(['A','B']as const).map(lane=><button key={lane} aria-pressed={editing===lane} onClick={()=>{setEditing(lane);setSingle('');}}>调整{lane}</button>)}</div><p role="status" className="lab-status">正在调整 {editing} · 实验参数尚未整合</p>

 <ParameterEditor value={current} onChange={edit} onCommit={commit} single={single} setSingle={setSingle}/>
 {current.mode==='physics'&&<div className="lab-feel">当前组合：{current.damping/(2*Math.sqrt(current.stiffness))<.65?'回弹明显':current.damping/current.stiffness>.16?'柔和缓慢':'稳定、少振荡'}<small>基于质量1估算，实际运动由同一spring引擎计算。</small></div>}
 <label className="lab-auto"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>松开滑块自动重播（合并为最后一次请求）</label><button onClick={()=>choose(defaultMotion())}>恢复当前侧默认</button>
 <details><summary>真实性与时长说明</summary><p>正式M01共享布局使用0→1000的投影弹簧。这里调用同版本公开spring计算器，并将进度映射到实际选中块，避免访问库内部的私有播放句柄。</p><p>物理模式的完成时长由真实收敛条件决定；时长模式由duration＋bounce决定，刚度、阻尼不混入计算。后者改变物理手感，属于待整合实验。</p><p>逐帧为逻辑时间±16.667ms，可重复回看；不是对实际屏幕帧的录像。预览不覆盖完整页面布局、交叉淡化、速度继承或连续打断场景。</p></details>
 <PlanManager configs={configs} editing={editing} rate={rate} onLoad={(lane,plan)=>{setConfigs(c=>({...c,[lane]:structuredClone(plan.motion)}));setRate(plan.previewRate);setSingle('');}}/>
 </section><section className="lab-preview-panel"><div className="lab-preview-toolbar"><div role="group" aria-label="预览模式">{['抽象效果预览','简化组件预览','真实组件预览'].map((name,index)=><button key={name} aria-pressed={mode===index} onClick={()=>setMode(index)}>{name}</button>)}</div><span>参数规则 M01 / v2</span></div>
 <p className="ux-preview-help">抽象效果预览看运动节奏，简化组件预览看布局关系，真实组件预览看实际组件。这里不是完整正式页面，接入后仍需另行验收。</p><p className="lab-preview-note">{mode===0?'代理仅观察运动规律，不代表真实页面视觉。':mode===1?'保留240px宽、40px行高与2px间距，减少装饰。':'直接复用真实SidebarItem与选中块样式；两侧独立状态，无业务导航。'}</p>
 <div className="lab-transport"><label>预览播放倍率<select aria-label="预览播放倍率" value={rate} onChange={e=>setRate(Number(e.target.value))}>{rates.map(r=><option key={r} value={r}>{r}×</option>)}</select></label><div className="lab-play-buttons"><button className="primary" onClick={()=>play()}>同时重播A/B</button><button onClick={transport.pause}>暂停</button><button onClick={transport.resume}>继续</button><button disabled={!transport.snapshot.run} onClick={()=>transport.step(-1000/60)}>后退一帧</button><button disabled={!transport.snapshot.run} onClick={()=>transport.step(1000/60)}>前进一帧</button><button onClick={()=>{setConfigs(c=>({A:structuredClone(c.B),B:structuredClone(c.A)}));setSingle('');}}>交换A/B</button><button onClick={()=>setConfigs(c=>({...c,A:defaultMotion()}))}>恢复A默认</button></div><small>统一倍率 {rate}× · 每次同时重播从“工作台”到“设置” · 一帧=逻辑时间16.667ms</small></div>
 {error&&<LabError error={error}/>}{reduced&&<p className="lab-reduced">当前预览已启用减少动态，播放直接到终点。</p>}
 <div className="lab-playback" data-running={transport.snapshot.busy} data-paused={transport.snapshot.paused} data-run-id={transport.snapshot.run}>{transport.snapshot.paused?'已暂停':transport.snapshot.busy?'播放中':'已停止'}{transport.snapshot.queued?' · 已排入最新重播':''} · 倍率{rate}×</div>
 <div className="lab-ab">{(['A','B']as const).map(lane=><div className="lab-lane" key={lane}><div className="lab-lane-title"><strong>{lane} · {lane==='A'?'基准':'实验'}</strong><button onClick={()=>play([lane])}>{'重播'+lane}</button></div><p className="lab-time" data-time-lane={lane}>{transport.snapshot[lane].time.toFixed(1)} / {transport.snapshot[lane].duration} ms（逻辑时间）</p><Preview lane={lane} mode={mode} target={transport.snapshot[lane].target} offset={transport.offsets[lane]} onNavigate={target=>play([lane],target,false)}/></div>)}</div>
 <details open className="lab-differences"><summary>A/B参数差异（修改后需重播生效）</summary><table><thead><tr><th>参数</th><th>A</th><th>B</th></tr></thead><tbody>{compareKeys.map(key=><tr className={text('A',key)!==text('B',key)?'is-different':''} key={key}><td className="ux-param-name">{parameterName(key)}<details className="ux-technical-info"><summary>技术字段</summary><code>{key}</code></details></td><td>{text('A',key)}</td><td>{text('B',key)}</td></tr>)}</tbody></table></details>
 </section></div><footer className="lab-footer">保存不代表正式整合 · 预览倍率仅影响观察时钟 · 快速试调仅支持M01；其他设计请从顶部目录进入</footer></div>;
}
function Workspace(){
 const [route,setRoute]=useState(()=>{const q=new URLSearchParams(location.hash.slice(1)),kind=q.get('kind'),id=q.get('id');return q.get('view')==='design'&&(kind==='project'||kind==='reference')&&id?{owner:{kind,id} as MotionOwner,schemeId:q.get('scheme')??'',tick:0}:null;});
 const [page,setPage]=useState<'assets'|'lab'|'project'|'reference'|'design'>(()=>route?'design':new URLSearchParams(location.hash.slice(1)).get('view')==='lab'?'lab':'assets'),[focus,setFocus]=useState({project:{id:'',tick:0},reference:{id:'',tick:0}});
 function openDesign(owner:MotionOwner,schemeId=''){setRoute(r=>({owner,schemeId,tick:(r?.tick??0)+1}));setPage('design');}
 return <><nav className="lab-workspace-nav" aria-label="工作台功能">{([['assets','动效资产总览'],['lab','M01 快速试调'],['project','项目动效目录'],['reference','外部参考动效']]as const).map(([id,name])=><button key={id} aria-pressed={page===id} onClick={()=>{window.dispatchEvent(new Event('lab-v2-updated'));history.replaceState(null,'',location.pathname);setPage(id);}}>{name}</button>)}{route&&<button aria-pressed={page==='design'} onClick={()=>openDesign(route.owner,route.schemeId)}>返回当前设计</button>}</nav>{page==='assets'&&<AssetOverview onDesign={(id,scheme)=>openDesign({kind:'project',id},scheme)} onCatalog={id=>{setFocus(f=>({...f,project:{id,tick:f.project.tick+1}}));setPage('project');}}/>}<div hidden={page!=='lab'}><Lab/></div>{(['project','reference']as const).map(kind=><div hidden={page!==kind} key={kind}><CatalogManager kind={kind} focus={focus[kind]} onDesign={(kind,id)=>openDesign({kind,id})} onLocate={(target,id)=>{setFocus(f=>({...f,[target]:{id,tick:f[target].tick+1}}));setPage(target);history.replaceState(null,'',location.pathname);}}/></div>)}{page==='design'&&route&&<DesignEntry key={route.tick+'-'+route.owner.kind+'-'+route.owner.id} owner={route.owner} schemeId={route.schemeId} onSelection={schemeId=>setRoute(r=>r?{...r,schemeId}:r)} onOpen={openDesign}/>}</>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Workspace/></React.StrictMode>);
