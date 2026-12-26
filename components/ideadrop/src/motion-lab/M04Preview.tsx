import {useState} from 'react';import {Home,CheckCheck,Folder,X} from 'lucide-react';import SidebarItem from '../sidebar/SidebarItem';import type {M04Frame} from './m04';import type {Frame2D} from './motion2D';
const style2D=(f:Frame2D)=>({transform:`translate3d(${f.x}px, ${f.y}px, 0) scale(${f.scale}) rotate(${f.rotate}deg)`,opacity:f.opacity});
export function M04Preview({frame,layer,open,lane,onDismiss}:{frame:M04Frame,layer:number,open:boolean,lane:string,onDismiss:()=>void}){
 const [notice,setNotice]=useState('');const items=[['工作台',Home],['待办',CheckCheck],['项目',Folder]] as const;
 return <div className="m04-viewport" data-m04-lane={lane} data-layer={layer} data-frame={JSON.stringify(frame)} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();onDismiss();}if(e.key==='Tab'&&open){const el=e.currentTarget.querySelector('.m04-drawer'),nodes=el?.querySelectorAll<HTMLButtonElement>('button'),first=nodes?.[0],last=nodes?.[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}>
 <div className="m04-background" aria-hidden="true">{layer===0?'几何运动观察区':'隔离手机画布 · 非真实业务页面'}</div>
 <button tabIndex={-1} className="m04-scrim" aria-label={'关闭'+lane+'模拟遮罩'} style={{opacity:frame.scrim,pointerEvents:open?'auto':'none'}} onClick={onDismiss}/>
 <section className="m04-drawer" role="dialog" aria-label={lane+'右侧模拟抽屉'} aria-hidden={!open} {...(!open?{inert:''} as any:{})} data-side="right" style={{...style2D(frame.panel),height:frame.height,pointerEvents:open?'auto':'none'}}>
 <button type="button" className="m04-close" aria-label={'关闭'+lane+'模拟抽屉'} onClick={onDismiss}><X size={17}/></button>
 <div className="m04-group" style={style2D(frame.groups[0])}>{layer===0?<div className="m04-proxy-bar"/>:<><h3>我的工作台</h3><p>从右侧进入</p></>}</div>
 <div className="m04-group m04-body" style={style2D(frame.groups[1])}>{layer===0?<><div className="m04-proxy-bar"/><div className="m04-proxy-bar"/></>:layer===1?items.map(([label])=><button key={label} onClick={()=>setNotice('仅模拟选择：'+label)}>{label}</button>):items.map(([label,Icon],i)=><SidebarItem key={label} id={'m04-'+lane+i} label={label} Icon={Icon} active={false} collapsed={false} onClick={()=>setNotice('仅模拟选择：'+label)} space={'m04-preview-'+lane} reduced={true}/>)}</div>
 <div className="m04-group m04-footer" style={style2D(frame.groups[2])}>{layer===0?<div className="m04-proxy-bar"/>:<><button onClick={()=>setNotice('仅模拟操作，没有导航、AI或文件调用')}>模拟操作</button><small>{notice||'不写入个人业务数据'}</small></>}</div>
 </section></div>;
}
