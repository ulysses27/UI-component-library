import {useMemo} from 'react';
import {LayoutProvider,type LayoutItem} from '../layout/LayoutProvider';
import GridCanvas from '../layout/GridCanvas';
import AIModule from './AIModule';
import MembersModule from './MembersModule';
import InboxModule from './InboxModule';
import RecentModule from './RecentModule';
export default function AIWorkspace({state,route,reduced,onLaunch,onDispatch,onImport,onSelect,onExpand,onCreate}:{state:any,route:string,reduced:boolean,onLaunch:(id:string)=>void,onDispatch:(id:string,body:string)=>Promise<void>,onImport:()=>void,onSelect:(item:any)=>void,onExpand:()=>void,onCreate:()=>void}){
 const known:Record<string,string>={codex:'ai-a',deepseek:'ai-b',workbuddy:'ai-c'};
 const ids=state.members.map((m:any)=>m.id).join('|');
 const catalog=useMemo(()=>[...state.members.map((m:any)=>({id:known[m.id]||'ai-'+m.id,size:'1x1',allowedSizes:['1x1','2x1']})),{id:'members',size:'1x2',allowedSizes:['1x2','2x2']},{id:'inbox',size:'1x1',allowedSizes:['1x1','2x1']},{id:'recent',size:'2x1',allowedSizes:['1x1','2x1','2x2']}] as LayoutItem[],[ids]);
 const items=state.items.filter((i:any)=>!i.deleted);
 const modules=[...state.members.map((member:any)=>({id:known[member.id]||'ai-'+member.id,title:member.name,content:<AIModule member={member} runs={state.runs} onLaunch={()=>onLaunch(member.id)} onDispatch={body=>onDispatch(member.id,body)}/>})),{id:'members',title:'AI 成员与窗口',content:<MembersModule members={state.members} onLaunch={onLaunch} onExpand={onExpand}/>},{id:'inbox',title:'素材收件箱',content:<InboxModule files={items.filter((i:any)=>i.kind==='file')} onImport={onImport} onSelect={onSelect}/>},{id:'recent',title:'最近想法',content:<RecentModule items={items.filter((i:any)=>['idea','note'].includes(i.kind))} onSelect={onSelect} onCreate={onCreate}/>}];
 return <LayoutProvider catalog={catalog}><GridCanvas modules={modules} route={route} reduced={reduced}/></LayoutProvider>;
}
