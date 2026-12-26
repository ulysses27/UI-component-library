import {ArrowUpRight} from 'lucide-react';
export default function MembersModule({members,onLaunch,onExpand}:{members:any[],onLaunch:(id:string)=>void,onExpand:()=>void}){
 return <div className="members-module"><p>应用配置与窗口入口</p>{members.map(m=><div className="module-member" key={m.id}><span className="member-orb" style={{'--pet-color':m.color}as React.CSSProperties}><i/><i/></span><div><strong>{m.name}</strong><small>{m.path?'已配置应用':'尚未配置应用'}</small></div><button className="icon" aria-label={'打开 '+m.name} onClick={()=>onLaunch(m.id)}><ArrowUpRight size={15}/></button></div>)}<button className="subtle" onClick={onExpand}>展开 AI 窗口 <ArrowUpRight size={13}/></button><p className="module-hint">自动输入、附件与结果读取仍需逐项验证。</p></div>;
}
