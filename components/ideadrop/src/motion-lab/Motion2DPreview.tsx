import {PageSurface} from '../components/PageSurface';
import {useMemo,type CSSProperties} from 'react';
import {Lightbulb} from 'lucide-react';
import SidebarItem from '../sidebar/SidebarItem';
import type {Adapter2D} from './contracts';
import {adapters2D} from './previewAdapters';
import {style2D,type compile2D} from './motion2DEngine';
function RealLabel({index}:{index:number}){return useMemo(()=><SidebarItem id={'preview-label-'+index} label={'想法与笔记 '+(index+1)} Icon={Lightbulb} active={false} collapsed={false} onClick={()=>{}} space={'g2d-'+index} reduced={true}/>,[index]);}
export function Motion2DPreview({adapter,layer,run,time,lane}:{adapter:Adapter2D,layer:number,run:ReturnType<typeof compile2D>,time:number,lane:string}){
 if(adapter==='page-content-v1'){const frame=run.at(time);return <div className="g2d-stage" data-g2d-lane={lane} data-g2d-layer={layer} data-time={time}><div data-sample={JSON.stringify(frame)}>{layer===2?<PageSurface frame={frame} page="isolated-preview" preview><h3>页面标题</h3><p>真实页面容器 · 隔离内容</p><button type="button">预览操作</button></PageSurface>:<div style={style2D(frame)} className={layer===0?'g2d-proxy':'g2d-simple'}>{layer===0?'':<><h3>简化页面</h3><p>保留标题、内容与操作区域</p><button type="button">预览操作</button></>}</div>}</div></div>;}
 const info=adapters2D[adapter];if(layer===2&&!info.real)return <div className="g2d-stage g2d-unavailable" data-g2d-lane={lane}><p>{info.limits}</p></div>;
 return <div className={'g2d-stage '+(adapter==='sidebar-label-v1'?'g2d-sidebar-stage':'')} data-g2d-lane={lane} data-g2d-layer={layer} data-time={time}><div className={layer===2?'g2d-real-sidebar modular-sidebar':'g2d-items'}>{Array.from({length:run.parameters.stagger.count},(_,index)=>{const f=run.at(time,index),style=style2D(f);return layer===2?<div key={index} className="g2d-real-label" data-sample={JSON.stringify(f)} style={{'--g2d-transform':style.transform,'--g2d-opacity':style.opacity,'--g2d-radius':style.borderRadius,'--g2d-filter':style.filter,'--g2d-shadow':style.boxShadow} as CSSProperties}><RealLabel index={index}/></div>:adapter==='sidebar-label-v1'?<div className="g2d-label-row" key={index}>{layer===1&&<Lightbulb size={20}/>}<span className={'g2d-label-target '+(layer===0?'is-proxy':'')} data-sample={JSON.stringify(f)} style={style}>{layer===0?'':'想法与笔记 '+(index+1)}</span></div>:<div key={index} className={layer===0?'g2d-proxy':'g2d-simple'} data-sample={JSON.stringify(f)} style={style}>{layer===0?<span aria-hidden="true"/>:<><Lightbulb size={18}/><span>简化内容卡片 {index+1}</span></>}</div>;})}</div></div>;
}
