import {canonical} from './model.ts';
import {validateV2,type RepositoryV2} from './modelV2.ts';
import {connect2DProject,createOwnedScheme} from './designOperations.ts';
import {compile2D,easing2D} from './motion2DEngine.ts';
import {validate2D,type Frame2D,type Motion2D} from './motion2D.ts';

// 本地设计提案，来源是生产SidebarItem源码与用户的柔和手感要求，不是网络案例。
const frame:Frame2D={x:0,y:0,scale:1,rotate:0,opacity:1,borderRadius:0,blur:0,shadow:0};
export const m03Candidates=[
 {id:'A',name:'[M03-A] 轻柔跟随',description:'文字轻移8px，稍候侧栏让出空间后出现；无回弹。',parameters:{kind:'2d',from:{...frame,x:-8,opacity:0},to:{...frame},transition:{mode:'tween',durationMs:480,delayMs:80,ease:{type:'bezier',points:[.45,0,.2,1]}},stagger:{count:3,eachMs:0,order:'forward'}}},
 {id:'B',name:'[M03-B] 错峰浮现',description:'轻移10px并上浮3px，三行相隔35ms，节奏更舒展。',parameters:{kind:'2d',from:{...frame,x:-10,y:3,opacity:0},to:{...frame},transition:{mode:'tween',durationMs:620,delayMs:110,ease:{type:'named',name:'easeInOut'}},stagger:{count:3,eachMs:35,order:'forward'}}},
 {id:'C',name:'[M03-C] 克制弹性',description:'轻移6px，以真实弹簧缓缓落定，回弹受到抑制。',parameters:{kind:'2d',from:{...frame,x:-6,opacity:0},to:{...frame},transition:{mode:'spring',stiffness:180,damping:28,mass:1,restProgress:.001,restSpeed:.01,delayMs:60},stagger:{count:3,eachMs:20,order:'forward'}}}
] as const;
export function prepareM03Candidates(input:RepositoryV2){
 let data=validateV2(input);const project=data.projects.find(p=>p.id==='project:M03');if(!project)throw Error('请先在目录登记M03');
 const current=data.definitions.find(d=>d.id===project.definitionId);
 if(current&&(current.motionKind!=='G2D'||current.adapter!=='sidebar-label-v1'))throw Error('M03已有其他设计契约，不能替换');
 if(!current)data=connect2DProject(data,project.id);
 for(const candidate of m03Candidates){const p=validate2D(candidate.parameters);compile2D(p);const found=data.schemes.find(s=>s.owner.kind==='project'&&s.owner.id===project.id&&s.name===candidate.name);
  if(found){const first=data.revisions.find(r=>r.schemeId===found.id&&r.sequence===1);if(found.definitionId!==data.projects.find(p=>p.id===project.id)!.definitionId||!first||canonical(first.parameters)!==canonical(p))throw Error('同名候选内容不同，请先检查，不会覆盖');continue;}
  data=createOwnedScheme(data,{kind:'project',id:project.id},candidate.name,p);
 }
 return data;
}

// 仅工作台交互演练：复用G2D采样，从当前画面接续，不宣称原生速度继承。
export function compileM03Interaction(input:Motion2D,frames:Frame2D[],width:number,open:boolean,interrupted=false){
 const p=validate2D(input),widthEase=easing2D({type:'bezier',points:[.45,0,.2,1]});
 const runs=frames.map((from,index)=>{const entryOrder=p.stagger.order==='forward'?index:frames.length-1-index,order=open?entryOrder:frames.length-1-entryOrder;return compile2D({...p,from,to:open?p.to:p.from,transition:{...p.transition,delayMs:interrupted?0:open?p.transition.delayMs+order*p.stagger.eachMs:order*p.stagger.eachMs},stagger:{count:1,eachMs:0,order:'forward'}});});
 const duration=Math.max(460,...runs.map(r=>r.duration)),target=open?240:64;
 return {duration,at:(time:number)=>({width:width+(target-width)*widthEase(Math.max(0,Math.min(1,time/460))),frames:runs.map(r=>r.at(time))})};
}
