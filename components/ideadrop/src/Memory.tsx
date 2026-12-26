import {useEffect,useMemo,useRef,useState} from 'react';
import {MoreHorizontal,Check,RotateCcw,Play,Pause,ArrowUpRight,Orbit,CalendarDays,Search,X,Trophy,FileImage,Send,Plus} from 'lucide-react';
import {MemoryScene} from './memory/MemoryScene';
import {projectMemories,filterMemoryByDate} from './memory/model.mjs';
import {useMotionPreference} from './motion/useMotionPreference';
import './memory/memory.css';
type Row=Record<string,any>;
type Props={items:Row[],achievements:Row[],projects:Row[],mode:string,relations:Row[],onSelect:(item:Row)=>void,reduced:boolean,onMode:(mode:string)=>void,onCreate:()=>void,onDispatch:(id:string)=>void,onRemember:(id:string)=>Promise<unknown>,focus?:{date?:string,sourceId?:string}|null};
const modes=[['universe','时间宇宙'],['tree','记忆树'],['sphere','记忆球']];
const kindLabel:Row={idea:'想法',note:'笔记',todo:'待办',file:'素材',achievement:'成就'};
export default function Memory({items,achievements,projects,mode,relations,onSelect,reduced,onMode,onCreate,onDispatch,onRemember,focus}:Props){
 const host=useRef<HTMLDivElement>(null),scene=useRef<MemoryScene|null>(null),selectCallback=useRef<(id:string)=>void>(()=>{});
 const [selected,setSelected]=useState<string|null>(null),[from,setFrom]=useState(focus?.date||''),[to,setTo]=useState(focus?.date||''),[query,setQuery]=useState(''),[menu,setMenu]=useState(false),[rotating,setRotating]=useState(false),[failed,setFailed]=useState(false),[hover,setHover]=useState(false),[feedback,setFeedback]=useState(''),[busy,setBusy]=useState(false);
 const menuRoot=useRef<HTMLDivElement>(null),menuButton=useRef<HTMLButtonElement>(null),menuPanel=useRef<HTMLDivElement>(null);
 const reduce=useMotionPreference(reduced);
 const [preview,setPreview]=useState(''),[previewError,setPreviewError]=useState('');
 const all=useMemo(()=>projectMemories(items,achievements,relations,projects),[items,achievements,relations,projects]);
 const graph=useMemo(()=>{const dated=filterMemoryByDate(all,{from,to});if(!query.trim())return dated;const q=query.trim().toLowerCase(),ids=new Set(dated.nodes.filter((n:Row)=>n.title.toLowerCase().includes(q)).map((n:Row)=>n.id));return {...dated,nodes:dated.nodes.filter((n:Row)=>ids.has(n.id)),links:dated.links.filter((l:Row)=>ids.has(l.source)&&ids.has(l.target)),groups:dated.groups.map((g:Row)=>({...g,memberIds:g.memberIds.filter((id:string)=>ids.has(id))})).filter((g:Row)=>g.memberIds.length)};},[all,from,to,query]);
 const active=graph.nodes.find((n:Row)=>n.id===selected),source=active?.type==='record'?items.find(i=>i.id===active.sourceId):achievements.find(i=>i.id===active?.sourceId);
 const months=useMemo(()=>[...new Set(all.nodes.map((n:Row)=>n.localDate?.slice(0,7)).filter(Boolean))].sort().reverse() as string[],[all]);
 selectCallback.current=id=>setSelected(id);
 useEffect(()=>{if(!host.current)return;const el=host.current,error=()=>setFailed(true);el.addEventListener('memory-render-error',error);try{scene.current=new MemoryScene(el,id=>selectCallback.current(id),()=>setRotating(false));}catch{setFailed(true);}return()=>{el.removeEventListener('memory-render-error',error);scene.current?.dispose();scene.current=null;};},[]);
 useEffect(()=>{scene.current?.setGraph(graph);if(selected&&!graph.nodes.some((n:Row)=>n.id===selected))setSelected(null);},[graph]);
 useEffect(()=>{scene.current?.setMode(mode);},[mode]);
 useEffect(()=>{scene.current?.select(selected);},[selected]);
 useEffect(()=>{
  let cancelled=false;setPreview('');setPreviewError('');scene.current?.setPreview(null);
  const path=source?.path;
  if(active?.kind==='file'&&path&&/\.(png|jpe?g|webp|gif|bmp)$/i.test(path)){
   window.desktop.preview(path).then((url:string)=>{if(!cancelled){setPreview(url);scene.current?.setPreview(active.id,url);}}).catch(()=>{if(!cancelled)setPreviewError('预览不可用，原文件可能已移动。打开原内容可重新关联。');});
  }
  return()=>{cancelled=true;};
 },[active?.id,source?.path]);
 useEffect(()=>{scene.current?.setReduced(reduce);if(reduce)setRotating(false);},[reduce]);
 useEffect(()=>{scene.current?.setRotating(rotating);},[rotating]);
 useEffect(()=>{if(focus?.date){setFrom(focus.date);setTo(focus.date);}if(focus?.sourceId)setSelected(focus.sourceId);},[focus]);
 useEffect(()=>{if(!menu)return;requestAnimationFrame(()=>menuPanel.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());const close=(e:PointerEvent)=>{if(!menuRoot.current?.contains(e.target as Node))setMenu(false);};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close);},[menu]);
 function closeMenu(){setMenu(false);menuButton.current?.focus();}
 function monthRange(value:string){setFrom(value+'-01');const [year,month]=value.split('-').map(Number);setTo(value+'-'+String(new Date(year,month,0).getDate()).padStart(2,'0'));}
 function clear(){setFrom('');setTo('');setQuery('');}
 function accepts(e:React.DragEvent){return e.dataTransfer.types.includes('text/ideadrop');}
 async function drop(e:React.DragEvent){e.preventDefault();setHover(false);const id=e.dataTransfer.getData('text/ideadrop');if(!id||busy)return;setBusy(true);try{await onRemember(id);setFeedback('已加入记忆，原内容保持完整');}catch(e:any){setFeedback(e.message||'未能加入记忆，请重试');}finally{setBusy(false);}}
 const optionsKey=(e:React.KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();closeMenu();return;}const buttons=Array.from(menuPanel.current?.querySelectorAll<HTMLElement>('button:not(:disabled)')||[]),index=buttons.indexOf(document.activeElement as HTMLElement);if(['ArrowDown','ArrowUp','Home','End','Tab'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowUp'||(e.key==='Tab'&&e.shiftKey)?-1:1)+buttons.length)%buttons.length;buttons[next]?.focus();}};
 return <section className="memory-explorer" aria-label="记忆浏览器">
  <div className="memory-filter-bar"><label className="memory-search"><Search size={16}/><input aria-label="搜索记忆" placeholder="寻找一段记忆" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="memory-date-range"><CalendarDays size={15}/><label><span className="sr-only">记忆开始日期</span><input type="date" aria-label="记忆开始日期" value={from} max={to||undefined} onChange={e=>setFrom(e.target.value)}/></label><span>—</span><label><span className="sr-only">记忆结束日期</span><input type="date" aria-label="记忆结束日期" value={to} min={from||undefined} onChange={e=>setTo(e.target.value)}/></label></div>{(from||to||query)&&<button className="icon" aria-label="清除记忆筛选" onClick={clear}><X size={16}/></button>}</div>
  {from&&to&&from>to&&<p className="memory-feedback" role="alert">开始日期不能晚于结束日期。</p>}
  <div className="memory-stage-layout">
   <div className={'memory-scene '+(hover?'is-receiving':'')} onDragOver={e=>{if(accepts(e)&&!busy){e.preventDefault();e.dataTransfer.dropEffect='copy';setHover(true);}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setHover(false);}} onDrop={drop}>
    <div className="memory-canvas-host" ref={host}/>
    <div className="memory-scene-meta" aria-live="polite"><span className="memory-status-light"/>{graph.nodes.length} 个真实条目 <span className="memory-meta-divider">/</span> {months.length} 个时间章节</div>
    {!graph.nodes.length&&<div className="memory-empty"><div className="memory-empty-orbit"><Orbit size={27}/></div><h2>{all.nodes.length?'这个范围还没有记忆':'为生活留一个坐标'}</h2><p>{all.nodes.length?'换一个日期范围，或清除筛选再看看。':'保存照片、想法与值得纪念的一刻，它们会在这里相遇。'}</p><button onClick={all.nodes.length?clear:onCreate}>{all.nodes.length?'查看全部记忆':'写下第一份记忆'}<Plus size={15}/></button></div>}
    {failed&&graph.nodes.length>0&&<div className="memory-fallback" role="status"><Orbit size={26}/><h2>当前无法显示三维画面</h2><p>记忆完整保留，可在下方列表继续查看。</p></div>}
    <div className="memory-scene-caption">{modes.find(([id])=>id===mode)?.[1]||'时间宇宙'}<span>拖动旋转 · 滚轮缩放 · 点选记忆</span></div>
    <div className="memory-options" ref={menuRoot}>
     {menu&&<div className="memory-options-panel" role="menu" aria-label="记忆视图选项" ref={menuPanel} onKeyDown={optionsKey}><small>观看方式</small>{modes.map(([id,label])=><button key={id} role="menuitemradio" aria-checked={mode===id} onClick={()=>{onMode(id);closeMenu();}}><span>{label}</span>{mode===id&&<Check size={15}/>}</button>)}<div className="memory-menu-divider"/><button role="menuitem" onClick={()=>{scene.current?.fit();closeMenu();}}><RotateCcw size={15}/>回到中心</button><button role="menuitem" disabled={reduce} onClick={()=>{setRotating(!rotating);closeMenu();}}>{rotating?<Pause size={15}/>:<Play size={15}/>} {rotating?'暂停缓慢旋转':'缓慢旋转'}</button></div>}
     <button className="memory-options-button" ref={menuButton} aria-label="视图选项" title="视图选项" aria-haspopup="menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}><MoreHorizontal size={20}/></button>
    </div>
    {(hover||busy)&&<div className="memory-drop-feedback" role="status"><Plus size={23}/>{busy?'正在加入记忆…':'松手，将这份内容加入记忆'}</div>}
   </div>
   <aside className="memory-inspector" aria-label="记忆详情">
    {active&&source?<><div className="memory-inspector-type">{active.type==='achievement'?<Trophy size={17}/>:active.kind==='file'?<FileImage size={17}/>:<Orbit size={17}/>}<span>{kindLabel[active.kind]||'记忆'}</span><button className="icon" aria-label="取消选择记忆" onClick={()=>setSelected(null)}><X size={15}/></button></div><h2>{active.title}</h2><time>{active.localDate||'未标注日期'}</time>{preview&&<img className="memory-photo-preview" src={preview} alt={active.title+'的预览'}/>}{previewError&&<p className="memory-preview-error" role="status">{previewError}</p>}<p className="memory-inspector-copy">{source.body?.slice(0,220)|| (active.type==='achievement'?'这是你真实完成行动后留下的成就。':source.path?'原文件仍保存在你选择的位置。':'给这份记忆补充几句话，以后会更容易找回。')}</p>{active.type==='record'&&<div className="memory-inspector-actions"><button onClick={()=>onSelect(source)}>查看原内容<ArrowUpRight size={15}/></button><button className="subtle" onClick={()=>onDispatch(source.id)}><Send size={15}/>交给 AI</button></div>}<div className="memory-detail-separator"/><p className="memory-detail-group">{all.groups.find((g:Row)=>g.id===active.groupId)?.label}</p></>:<div className="memory-inspector-intro"><Orbit size={26}/><h2>拾起一段记忆</h2><p>点选星点或下方条目，查看它的时间、内容与来处。</p></div>}
    {months.length>0&&<div className="memory-chapters"><h3>时间章节</h3>{months.map(month=><button key={month} className={from?.slice(0,7)===month?'active':''} onClick={()=>monthRange(month)}><span>{month.replace('-',' / ')}</span><small>{all.nodes.filter((n:Row)=>n.localDate?.startsWith(month)).length}</small></button>)}</div>}
   </aside>
  </div>
  {feedback&&<div className="memory-feedback" role="status">{feedback}<button className="icon" aria-label="关闭记忆提示" onClick={()=>setFeedback('')}><X size={15}/></button></div>}
  <div className="memory-ledger-heading"><h2>留下的记忆 <span>{graph.nodes.length}</span></h2><p>每个星点，都有真实的来处。</p></div>
  <div className="memory-ledger">{graph.nodes.map((node:Row)=><button key={node.id} className={'memory-ledger-item '+(selected===node.id?'is-selected':'')} aria-label={'选择记忆：'+node.title} aria-pressed={selected===node.id} onClick={()=>setSelected(node.id)}><span className={'memory-kind-mark kind-'+node.kind}>{node.type==='achievement'?<Trophy size={17}/>:node.kind==='file'?<FileImage size={17}/>:<Orbit size={17}/>}</span><span><strong>{node.title}</strong><small>{node.localDate||'未标注日期'} · {kindLabel[node.kind]||'记忆'}</small></span><ArrowUpRight size={15}/></button>)}</div>
 </section>;
}
