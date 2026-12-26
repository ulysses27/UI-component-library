export const uid = () => crypto.randomUUID();
export const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export function toggleTodo(state,id){
  const n=structuredClone(state),item=n.items.find(i=>i.id===id&&!i.deleted);
  if(!item||item.kind!=='todo')throw new Error('待办不存在');
  item.done=!item.done;
  if(!item.done)return n;
  const now=new Date().toISOString();
  if(!item.completedAt){item.completedAt=now;n.events.push({id:uid(),title:'完成：'+item.title,type:'todo',sourceId:id,date:now});}
  if(item.repeat&&item.repeat!=='无'&&!n.items.some(i=>i.repeatParentId===id)){
    const date=new Date((item.date||today())+'T12:00:00');date.setDate(date.getDate()+(item.repeat==='每周'?7:1));
    const next={...item,id:uid(),done:false,date:date.toLocaleDateString('sv-SE'),created:now,repeatParentId:id};
    delete next.completedAt;delete next.subDone;n.items.push(next);
  }
  return n;
}
export function createState() {
  return {schema:1,items:[],projects:[],runs:[],reviews:[],events:[],relations:[],achievements:[],focus:[],favorites:[],
    members:[{id:'codex',name:'Codex',color:'#a8cfac',path:'',capabilities:{launch:'unverified',input:'unverified',attachment:'unverified',result:'manual'}},{id:'deepseek',name:'DeepSeek',color:'#9bb9f4',path:'',capabilities:{launch:'unverified',input:'unverified',attachment:'unverified',result:'manual'}},{id:'workbuddy',name:'WorkBuddy',color:'#e7b8e7',path:'',capabilities:{launch:'unverified',input:'unverified',attachment:'unverified',result:'manual'}}],
    settings:{nav:'side',activeSpace:'personal',spacePages:{personal:'home',ai:'console'},view:'mixed',ratio:65,memory:'universe',reduced:false,pet:true,petColor:'#adcdff',retention:30,widgets:['tasks','calendar','recent','focus','favorites'],hidden:[],sizes:{}}};
}
export function dispatchTask(state, sourceId, members, instruction) {
  const n=structuredClone(state), source=n.items.find(i=>i.id===sourceId&&!i.deleted);
  if(!source) throw new Error('找不到投放内容');
  const targets=[...new Set(members)];
  if(!targets.length || targets.some(id=>!n.members.some(m=>m.id===id))) throw new Error('请选择已配置的 AI');
  const group=uid(), now=new Date().toISOString();
  for(const memberId of targets) n.runs.push({id:uid(),group,sourceId,memberId,title:source.title,input:source.body||'',instruction:instruction||'请处理这份内容',attachments:source.path?[source.path]:[],status:'prepared',result:'',attempt:1,created:now});
  n.events.push({id:uid(),type:'dispatch',title:`投放：${source.title}`,date:now,sourceId});
  return n;
}
export function reviewRun(state, runId, decision, comment) {
  const n=structuredClone(state), r=n.runs.find(r=>r.id===runId);
  if(!r || !r.result?.trim() || r.status!=='review') throw new Error('需要先回传结果并进入待审核');
  if(!['accepted','rework'].includes(decision)) throw new Error('审核决定无效');
  if(decision==='rework'&&!comment.trim()) throw new Error('请填写返工意见');
  const now=new Date().toISOString();
  r.status=decision;
  n.reviews.push({id:uid(),runId,decision,comment,date:now});
  n.events.push({id:uid(),title:`${decision==='accepted'?'审核通过':'要求返工'}：${r.title}`,type:'review',date:now,sourceId:r.sourceId});
  if(decision==='rework') n.runs.push({...r,id:uid(),parentId:r.id,status:'prepared',result:'',instruction:r.instruction+'\n返工要求：'+comment,attempt:r.attempt+1,created:now});
  return n;
}
export function validateState(value) {
  if(!value||value.schema!==1) throw new Error('备份版本不受支持');
  for(const k of ['items','projects','runs','reviews','events','relations','achievements','focus','favorites','members']) {
    if(!Array.isArray(value[k])||value[k].some(x=>!x||typeof x!=='object'||typeof x.id!=='string')) throw new Error('备份数据格式错误：'+k);
    if(new Set(value[k].map(x=>x.id)).size!==value[k].length) throw new Error('备份中有重复编号');
  }
  if(!value.settings||!Array.isArray(value.settings.widgets)||!Array.isArray(value.settings.hidden)) throw new Error('备份设置格式错误');
  for(const i of value.items) if(typeof i.title!=='string'||typeof i.kind!=='string') throw new Error('备份内容格式错误');
  return value;
}
