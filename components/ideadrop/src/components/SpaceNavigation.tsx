import Sidebar from '../sidebar/Sidebar';
import {Bot,Home,PanelLeft,Settings} from 'lucide-react';

export type Space='personal'|'ai';
const personalPages=['home','tasks','ideas','projects','files','calendar','memory','achievements','settings'];
const aiPages=['console','workspace','projects','files','settings'];
export function SpaceBar({space,intentSpace,onSwitch,saving,failed,onSettings}:{space:Space,intentSpace?:Space,onSwitch:(space:Space)=>void,saving:boolean,failed:boolean,onSettings:()=>void}){
 return <div className="space-bar"><div className="space-brand"><span className="brand-symbol">i<span>·</span></span><div><strong>IdeaDrop</strong><small>给想法一个落脚点</small></div></div><div className="space-switch" role="group" aria-label="切换工作空间" data-space={intentSpace||space}><span className="space-switch-indicator"/>{(['personal','ai'] as Space[]).map(id=><button key={id} aria-pressed={space===id} onClick={()=>onSwitch(id)}>{id==='personal'?<Home size={16}/>:<Bot size={16}/>}<span>{id==='personal'?'个人工作区':'AI 工作区'}</span></button>)}</div><div className="space-status"><span className={'save-status '+(failed?'failed':'')} role="status">{failed?'保存未成功':saving?'保存中…':'✓ 已保存在本机'}</span><button className="icon" title="设置" aria-label="打开空间设置" onClick={onSettings}><Settings size={18}/></button></div></div>;
}
export function SpaceSidebar(props:any){return <Sidebar {...props}/>;}
