import {friendlyText,parameterName} from './uiText';
import {LabError} from './LabError';
import {useEffect,useRef,useState} from 'react';
import {HistoryPanel} from './HistoryPanel';
import {DeliveryPanel} from './DeliveryPanel';
import {restoreDraft} from './history';
import {readV2,commitV2} from './repositoryV2';
import {resolveOwner,type MotionOwner,type RepositoryV2} from './modelV2';
import {createOwnedScheme,designEligibility,checkReuse,reuseScheme} from './designOperations';
import {appendRevision,confirmRevision} from './schemeOperations';
import {defaultMotion,rates,validateMotion,type MotionConfig} from './plans';
import {ParameterEditor} from './ParameterEditor';
import {Preview} from './Preview';
import {useTransport} from './useTransport';
import {useMotionPreference} from '../motion/useMotionPreference';
import './design.css';
type Snapshot=ReturnType<typeof readV2>;
type Lane='A'|'B';
export function DesignSession({owner,schemeId,onOpen,onSelection}:{owner:MotionOwner,schemeId:string,onSelection:(id:string)=>void,onOpen:(owner:MotionOwner,schemeId?:string)=>void}){
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[pending,setPending]=useState(false);
 const [selected,setSelected]=useState(''),[revisionId,setRevisionId]=useState(''),[baseline,setBaseline]=useState(''),[name,setName]=useState(''),[single,setSingle]=useState(''),[mode,setMode]=useState(2),[rate,setRate]=useState(1),[auto,setAuto]=useState(true),[dirty,setDirty]=useState(false),[confirming,setConfirming]=useState(false);
 const [configs,setConfigs]=useState<Record<Lane,MotionConfig>>({A:defaultMotion(),B:defaultMotion()}),latest=useRef(configs),editRaw=useRef<string|null>(null);
 const [restoredFrom,setRestoredFrom]=useState('');
 const [target,setTarget]=useState(''),[targetName,setTargetName]=useState(''),[createdTarget,setCreatedTarget]=useState<{id:string,schemeId:string}|null>(null);
 latest.current=configs;
 const reduced=useMotionPreference(),transport=useTransport(rate,reduced);
 function load(snap:Snapshot,id:string,revId?:string){
  const scheme=snap.data.schemes.find(s=>s.id===id&&s.owner.kind===owner.kind&&s.owner.id===owner.id&&snap.data.definitions.some(d=>d.id===s.definitionId&&d.motionKind==='M01')),revision=snap.data.revisions.find(r=>r.id===(revId||scheme?.headRevisionId)&&r.schemeId===scheme?.id);
  setRestoredFrom(revision&&revId&&revId!==scheme?.headRevisionId?revision.id:'');editRaw.current=snap.raw;setSnapshot(snap);setSelected(scheme?.id??'');onSelection(scheme?.id??'');setRevisionId(revision?.id??'');setBaseline('');setDirty(Boolean(revision&&revId&&revId!==scheme?.headRevisionId));setConfirming(false);setSingle('');setError('');
  const next={A:defaultMotion(),B:validateMotion(revision?.parameters??defaultMotion())};latest.current=next;setConfigs(next);setRate(revision?.previewRate??1);transport.pause();
  const hash=new URLSearchParams({view:'design',kind:owner.kind,id:owner.id});if(scheme)hash.set('scheme',scheme.id);history.replaceState(null,'','#'+hash);
 }
 useEffect(()=>{try{const s=readV2(localStorage);resolveOwner(s.data,owner);const first=s.data.schemes.find(item=>item.owner.kind===owner.kind&&item.owner.id===owner.id&&s.data.definitions.some(d=>d.id===item.definitionId&&d.motionKind==='M01'));load(s,schemeId||first?.id||'');}catch(e){setError(String(e));}
  const refresh=()=>{try{setSnapshot(readV2(localStorage));}catch(e){setSnapshot(null);setError(String(e));}};
  window.addEventListener('storage',refresh);window.addEventListener('lab-v2-updated',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('lab-v2-updated',refresh);};
 },[]);
 const data=snapshot?.data,row=data?(owner.kind==='project'?data.projects:data.references).find(r=>r.id===owner.id):null,schemes=data?.schemes.filter(s=>s.owner.kind===owner.kind&&s.owner.id===owner.id&&data.definitions.some(d=>d.id===s.definitionId&&d.motionKind==='M01'))??[],scheme=schemes.find(s=>s.id===selected),revisions=data?.revisions.filter(r=>r.schemeId===selected).sort((a,b)=>a.sequence-b.sequence)??[],revision=revisions.find(r=>r.id===revisionId),eligible=data&&row?designEligibility(data,owner):null;
 const confirmations=data?.confirmations.filter(c=>revisions.some(r=>r.id===c.revisionId))??[],currentConfirmation=confirmations.at(-1),confirmedRevision=revisions.find(r=>r.id===currentConfirmation?.revisionId);
 const reuseCheck=data&&scheme&&revision&&target?checkReuse(data,scheme.id,revision.id,target):null;
 function play(lanes:Lane[]=['A','B'],target=8,common=true){try{transport.play(lanes,latest.current,target,common);setError('');}catch(e){setError(String(e));}}
 function edit(value:MotionConfig){const next={...latest.current,B:value};latest.current=next;setConfigs(next);setDirty(true);}
 async function persist(next:RepositoryV2,after?:(snap:Snapshot)=>void){
  if(!snapshot)return;setPending(true);setError('');setNotice('');
  try{await commitV2(localStorage,next,editRaw.current);const snap=readV2(localStorage);setSnapshot(snap);editRaw.current=snap.raw;window.dispatchEvent(new Event('lab-v2-updated'));after?.(snap);return true;}
  catch(e){setError(String(e));return false;}finally{setPending(false);}
 }
 async function create(){try{if(!data)return;const next=createOwnedScheme(data,owner,name,latest.current.B,rate),id=next.schemes.at(-1)!.id;if(await persist(next,s=>load(s,id)))setNotice('已保存版本 R1');}catch(e){setError(String(e));}}
 async function save(){try{if(!data||!scheme)return;const next=appendRevision(data,scheme.id,latest.current.B,rate,restoredFrom||undefined),seq=next.revisions.at(-1)!.sequence;if(await persist(next,s=>load(s,scheme.id)))setNotice(`已保存版本 R${seq}`);}catch(e){setError(String(e));}}
 async function confirm(){try{if(!data||!revision)return;if(await persist(confirmRevision(data,revision.id))){setConfirming(false);setNotice(`已确认保存的 R${revision.sequence}，未整合到生产项目`);}}catch(e){setError(String(e));}}
 async function reuse(){try{if(!data||!scheme||!revision)return;const next=reuseScheme(data,scheme.id,revision.id,target,targetName),copy=next.schemes.at(-1)!;if(await persist(next)){setCreatedTarget({id:target,schemeId:copy.id});setNotice('复用成功：已创建项目自己的新方案，未复制确认或执行集成');}}catch(e){setError(String(e));}}
 const params=[...new Set([...Object.keys(configs.A),...Object.keys(configs.B)])],value=(lane:Lane,k:string)=>String((configs[lane] as unknown as Record<string,unknown>)[k]??'不适用');
 return <main className="app motion-lab design-page" aria-label="独立动效设计"><header className="lab-header"><div><span className="lab-eyebrow">{owner.kind==='reference'?'参考动效设计':'项目动效设计'} / 侧栏滑动</span><h1>{owner.kind==='reference'?'参考设计':'项目设计'} · {row?.name??'记录不存在'}</h1><p>所有保存均属于此归属。确认只锁定设计版本，不代表正式集成。</p></div><span className="lab-safety">实验与生产隔离</span></header>
 {error&&<LabError error={error}/>}{notice&&<p role="status">{notice}</p>}
 {!snapshot&&<p>无法读取仓库。请返回目录检查，不覆盖或修复原始数据。</p>}
 {data&&row&&<><section className="design-schemes"><div><label>当前方案<select aria-label="当前方案" value={selected} onChange={e=>load(snapshot!,e.target.value)}><option value="">尚未选择方案</option>{schemes.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>新方案名称<input aria-label="新方案名称" value={name} onChange={e=>setName(e.target.value)} placeholder="为独立方案命名"/></label><button disabled={pending||!eligible?.definitionId||data.definitions.find(d=>d.id===eligible.definitionId)?.motionKind!=='M01'||!name.trim()} onClick={create}>新建方案并保存</button><button onClick={()=>{try{load(readV2(localStorage),selected);setNotice('已重新读取保存方案，临时实验已丢弃');}catch(e){setError(String(e));}}}>重新读取已保存方案（丢弃实验）</button></div>
 <p>{eligible?.reason&&friendlyText(eligible.reason)}</p>{scheme&&<><p>方案：{scheme.name} · {owner.kind==='project'?'属于当前项目动效':'属于当前参考动效'}</p><details className="ux-technical-info"><summary>方案技术信息（给 Codex）</summary><p>归属：{scheme.owner.kind} / {scheme.owner.id} · 参数规则：{scheme.definitionId}</p></details><p>当前确认：{confirmedRevision?`R${confirmedRevision.sequence}`:'尚未确认'}</p>{scheme.reuseSource&&<p>复用来源：{data.references.find(r=>r.id===scheme.reuseSource!.referenceId)?.name} / {data.schemes.find(s=>s.id===scheme.reuseSource!.schemeId)?.name} / R{data.revisions.find(r=>r.id===scheme.reuseSource!.revisionId)?.sequence}（{scheme.reuseSource.revisionId}）</p>}</>}
 </section>
 <div className="lab-body"><section className="lab-controls"><h2>实验参数 · B</h2><p>{dirty?'实验中：尚未保存；离开或刷新将丢失本次临时调整。':'当前为已载入参数；修改不覆盖任何历史。'}</p>
 <ParameterEditor definition={data.definitions.find(d=>d.id===(scheme?.definitionId??eligible?.definitionId))} value={configs.B} onChange={edit} onCommit={()=>{if(auto)play();}} single={single} setSingle={setSingle}/>
 <label className="lab-auto"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>调整后自动重播</label><button onClick={()=>{edit(defaultMotion());if(auto)play();}}>恢复实验默认参数</button><button disabled={!scheme||pending} onClick={save}>保存为新版本</button>
 <h2>已保存版本</h2><label>载入历史版本<select aria-label="载入历史版本" value={revisionId} onChange={e=>load(snapshot!,selected,e.target.value)}><option value="">尚无版本</option>{revisions.map(r=><option value={r.id} key={r.id}>R{r.sequence} · {new Date(r.createdAt).toLocaleString()}{confirmations.some(c=>c.revisionId===r.id)?' · 已确认':''}</option>)}</select></label>
 <p>载入历史只读取快照；保存时向最新版本链追加，不回滚或覆盖历史。</p><details className="ux-technical-info"><summary>查看已保存版本的完整参数（JSON）</summary><pre className="design-snapshot">{revision?JSON.stringify(revision.parameters,null,2):'尚无已保存快照'}</pre></details>
 <button disabled={!revision||pending||currentConfirmation?.revisionId===revisionId} onClick={()=>setConfirming(true)}>确认所选已保存版本</button>{confirming&&revision&&<div className="design-confirm"><p>锁定 R{revision.sequence} 的已保存快照。未保存实验不包含在内，旧确认继续保留。</p><button disabled={pending} onClick={confirm}>确认锁定此版本</button><button onClick={()=>setConfirming(false)}>取消确认</button></div>}
 {owner.kind==='reference'&&<section className="design-reuse"><h2>复用到项目</h2><p>来源：{row?.name} / {scheme?.name??'未选方案'} / {revision?`R${revision.sequence}（${revision.id}）`:'未选版本'}。仅复制已保存快照。</p><label>复用目标项目<select aria-label="复用目标项目" value={target} onChange={e=>{setTarget(e.target.value);setCreatedTarget(null);}}><option value="">选择目标项目</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><p>目标参数规则：{data.projects.find(p=>p.id===target)?.definitionId??'未绑定'}</p><label>目标新方案名称<input aria-label="目标新方案名称" value={targetName} onChange={e=>setTargetName(e.target.value)}/></label>{reuseCheck&&<div aria-label="复用兼容性检查"><p>{friendlyText(reuseCheck.conversion)}</p>{reuseCheck.issues.map((issue,i)=><p className="lab-error" key={i}>{friendlyText(issue)}</p>)}</div>}<button disabled={pending||!targetName.trim()||!reuseCheck?.compatible} onClick={reuse}>复用为项目新方案</button>{createdTarget&&<button onClick={()=>onOpen({kind:'project',id:createdTarget.id},createdTarget.schemeId)}>查看目标新方案</button>}</section>}
 </section>
 <section className="lab-preview-panel"><div className="lab-preview-toolbar"><div role="group" aria-label="设计预览模式">{['抽象效果预览','简化组件预览','真实组件预览'].map((s,i)=><button key={s} aria-pressed={mode===i} onClick={()=>setMode(i)}>{s}</button>)}</div></div><p className="ux-preview-help">抽象效果预览看运动节奏，简化组件预览看布局关系，真实组件预览看实际组件。这里不是完整正式页面，接入后仍需另行验收。</p><p className="lab-preview-note">{mode===0?'代理仅观察运动节奏，不代表真实视觉。':mode===1?'保留侧栏几何关系的简化组件预览。':'复用真实 SidebarItem 的固定几何预览。'}不预览该参考的任意视觉内容，不覆盖完整页面中断行为。</p>
 <label>A基准版本<select aria-label="A基准版本" value={baseline} onChange={e=>{const r=revisions.find(r=>r.id===e.target.value);setBaseline(e.target.value);const next={...latest.current,A:validateMotion(r?.parameters??defaultMotion())};latest.current=next;setConfigs(next);}}><option value="">M01 原始默认参数</option>{revisions.map(r=><option key={r.id} value={r.id}>R{r.sequence}</option>)}</select></label>
 <div className="lab-transport"><label>设计预览倍率<select aria-label="设计预览倍率" value={rate} onChange={e=>{setRate(Number(e.target.value));setDirty(true);}}>{rates.map(r=><option value={r} key={r}>{r}×</option>)}</select></label><div className="lab-play-buttons"><button onClick={()=>play()}>同时重播A/B</button><button onClick={()=>play(['A'])}>重播A</button><button onClick={()=>play(['B'])}>重播B</button><button onClick={transport.pause}>暂停</button><button onClick={transport.resume}>继续</button><button disabled={!transport.snapshot.run} onClick={()=>transport.step(1000/60)}>前进一帧</button><button disabled={!transport.snapshot.run} onClick={()=>transport.step(-1000/60)}>后退一帧</button></div></div>
 {reduced&&<p>当前预览已启用减少动态，直接到终点。</p>}<p>统一观察倍率 {rate}× · 逻辑帧 16.667ms · {transport.snapshot.busy?'播放中':'已停止'}</p>
 <div className="lab-ab">{(['A','B']as const).map(lane=><div key={lane} className="lab-lane"><strong>{lane} · {lane==='A'?'基准':'实验'}</strong><Preview lane={'design-'+lane} mode={mode} target={transport.snapshot[lane].target} offset={transport.offsets[lane]} onNavigate={t=>play([lane],t,false)}/></div>)}</div>
 <table aria-label="设计参数比较" className="design-differences"><caption>A 为所选保存版本/默认，B 为当前实验。参数变化重播后生效。</caption><thead><tr><th>参数</th><th>A</th><th>B</th></tr></thead><tbody>{params.map(k=><tr key={k} className={value('A',k)!==value('B',k)?'is-different':''}><td className="ux-param-name">{parameterName(k)}<details className="ux-technical-info"><summary>技术字段</summary><code>{k}</code></details></td><td>{value('A',k)}</td><td>{value('B',k)}</td></tr>)}</tbody></table>
 </section></div>
 {scheme&&<><HistoryPanel key={'history-'+scheme.id} data={data} schemeId={scheme.id} revisionId={revisionId} dirty={dirty} restoredFrom={restoredFrom} pending={pending} onRestore={id=>{const draft=restoreDraft(data,scheme.id,id);load(snapshot!,scheme.id,id);setRestoredFrom(draft.restoredFromRevisionId);setDirty(true);setNotice('已恢复为本次调整，原历史及确认保持不变；保存将追加新版本');}} onConfirm={async id=>{try{return await persist(confirmRevision(data,id));}catch(e){setError(String(e));return false;}}}/><DeliveryPanel key={'delivery-'+scheme.id} data={data} schemeId={scheme.id}/></>}
 </>}
 </main>;
}
