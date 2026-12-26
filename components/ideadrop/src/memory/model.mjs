// 日期字符串保留日历语义，带时区的时刻转换为本地日期。
export function localDate(value){
 if(typeof value!=='string'||!value)return null;
 if(/^\d{4}-\d{2}-\d{2}$/.test(value)){
  const [y,m,d]=value.split('-').map(Number),date=new Date(0);date.setUTCFullYear(y,m-1,d);date.setUTCHours(12,0,0,0);
  return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?value:null;
 }
 if(/^\d{4}-\d{2}-\d{2}T/.test(value)&&!localDate(value.slice(0,10)))return null;
 const d=new Date(value);return Number.isFinite(d.getTime())?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`:null;
}
const labels={idea:'想法',note:'笔记',todo:'待办',file:'素材'};
export function projectMemories(items=[],achievements=[],relations=[],projects=[]){
 const projectMap=new Map(projects.map(p=>[p.id,p.title])),groups=new Map(),nodes=[],seen=new Set();
 const add=(node,label)=>{if(seen.has(node.id))return;seen.add(node.id);nodes.push(node);if(!groups.has(node.groupId))groups.set(node.groupId,{id:node.groupId,label,memberIds:[]});groups.get(node.groupId).memberIds.push(node.id);};
 for(const item of items){
  if(!item.memory||item.deleted)continue;
  const tag=(Array.isArray(item.tags)?item.tags:String(item.tags||'').split(/[,，#\s]+/)).find(Boolean);
  const project=projectMap.get(item.projectId),groupId=project?'project:'+item.projectId:tag?'tag:'+tag:'kind:'+item.kind;
  add({id:item.id,sourceId:item.id,type:'record',kind:item.kind,title:item.title,localDate:localDate(item.memoryDate)||localDate(item.created),groupId},project||tag||labels[item.kind]||'记忆');
 }
 for(const a of achievements)if(!a.deleted)add({id:'achievement:'+a.id,sourceId:a.id,type:'achievement',kind:'achievement',title:a.title,localDate:localDate(a.date),groupId:'kind:achievement'},'成就');
 nodes.sort((a,b)=>a.id.localeCompare(b.id));
 const links=relations.filter(r=>seen.has(r.from)&&seen.has(r.to)&&r.from!==r.to).map(r=>({source:r.from,target:r.to,type:'reference',label:r.label||'关联'}));
 return {nodes,links,groups:[...groups.values()].sort((a,b)=>a.id.localeCompare(b.id))};
}
export function filterMemoryByDate(graph,range={}){
 const from=localDate(range.from),to=localDate(range.to);if(!from&&!to)return graph;
 const nodes=graph.nodes.filter(n=>n.localDate&&(!from||n.localDate>=from)&&(!to||n.localDate<=to)),ids=new Set(nodes.map(n=>n.id));
 return {nodes,links:graph.links.filter(l=>ids.has(l.source)&&ids.has(l.target)),groups:graph.groups.map(g=>({...g,memberIds:g.memberIds.filter(id=>ids.has(id))})).filter(g=>g.memberIds.length)};
}
function hash(id){let n=2166136261;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967295;}
export function layoutMemory(graph,mode){
 const points=new Map(),nodes=graph.nodes;if(!nodes.length)return points;
 if(nodes.length===1){points.set(nodes[0].id,{x:0,y:0,z:0});return points;}
 const months=[...new Set(nodes.map(n=>n.localDate?.slice(0,7)||'未标注日期'))].sort();
 for(let gi=0;gi<graph.groups.length;gi++){
  const group=graph.groups[gi],members=nodes.filter(n=>n.groupId===group.id),gcount=graph.groups.length;
  members.forEach((n,i)=>{
   let x,y,z;
   if(mode==='tree'){
    const columns=Math.min(40,Math.ceil(Math.sqrt(members.length*1.5))),rows=Math.ceil(members.length/columns);x=(gi-(gcount-1)/2)*Math.max(4,Math.sqrt(members.length)*.9)+(i%columns-(columns-1)/2)*.7;
    y=3-(Math.floor(i/columns)+1)*1.15;z=Math.sin(i*2.39996)*.65+rows*.02;
   }else if(mode==='sphere'){
    const phi=Math.acos(1-2*(i+.5)/members.length),theta=(gi+(i*.61803398875)%1)/gcount*Math.PI*2,r=6;
    x=r*Math.sin(phi)*Math.cos(theta);y=r*Math.cos(phi);z=r*Math.sin(phi)*Math.sin(theta);
   }else{
    const mi=months.indexOf(n.localDate?.slice(0,7)||'未标注日期'),siblings=members.filter(m=>(m.localDate?.slice(0,7)||'未标注日期')===(n.localDate?.slice(0,7)||'未标注日期')),index=siblings.findIndex(m=>m.id===n.id);
    const a=gi/Math.max(1,gcount)*Math.PI*2,spiral=index*2.399963,spread=Math.sqrt(index)*.58;
    x=(gcount>1?Math.cos(a)*3.2:0)+Math.cos(spiral)*spread;
    y=(gcount>1?Math.sin(a)*2.1:0)+Math.sin(spiral)*spread;
    z=(mi-(months.length-1)/2)*Math.min(4,22/Math.max(1,months.length-1))+(hash(n.id)-.5)*.7;
   }
   points.set(n.id,{x,y,z});
  });
 }
 // 包围盒居中，避免分类数量与条目密度将内容推向一侧。
 const values=[...points.values()],center={x:0,y:0,z:0};
 for(const key of ['x','y','z']){let min=Infinity,max=-Infinity;for(const p of values){min=Math.min(min,p[key]);max=Math.max(max,p[key]);}center[key]=(min+max)/2;}
 for(const p of points.values()){p.x-=center.x;p.y-=center.y;p.z-=center.z;}
 return points;
}
export function rememberItem(state,id,date){
 const chosen=state.items.find(i=>i.id===id&&!i.deleted);if(!chosen)throw new Error('找不到这条内容');
 if(date&&!localDate(date))throw new Error('请选择有效的回忆日期');
 const next=structuredClone(state),item=next.items.find(i=>i.id===id);item.memory=true;if(date)item.memoryDate=date;return next;
}
