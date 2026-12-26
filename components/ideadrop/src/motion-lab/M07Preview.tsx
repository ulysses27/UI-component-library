import {useState} from 'react';
import {AnimatePresence} from 'framer-motion';
import DialogSurface from '../components/DialogSurface';
import type {M07Parameters} from './m07';
export function M07Preview({parameters,layer,open,rate=1,onDismiss}:{parameters:M07Parameters,layer:number,open:boolean,rate?:number,onDismiss:()=>void}){
 const [notice,setNotice]=useState('');
 return <div className="m07-preview" data-m07-preview={layer} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onDismiss();}}}><AnimatePresence initial={false}>{open&&<DialogSurface key="m07" className="modal detail" m07={parameters} preview rate={rate} onDismiss={onDismiss}>
 <button className="close icon" aria-label="预览关闭" onClick={onDismiss}>×</button>
 <div>{layer===0?<div className="m07-proxy-line"/>:<><span className="eyebrow">{layer===2?'真实 DialogSurface · 隔离内容':'简化详情'}</span><h1>一份值得留下的想法</h1></>}</div>
 <div>{layer===0?<div className="m07-proxy-line"/>:<p className="body-text">标题、正文、关联内容和操作区域依次出现。这里使用临时预览内容，不会存入业务记录。</p>}</div>
 <div>{layer===0?<div className="m07-proxy-line"/>:<><h3>关联内容</h3><button onClick={()=>setNotice('隔离按钮已响应，不调用文件或AI。')}>查看关联</button></>}</div>
 <div className="detail-actions">{layer===0?<div className="m07-proxy-line"/>:<button onClick={()=>setNotice('隔离按钮已响应，不调用文件或AI。')}>修改</button>}</div>
 </DialogSurface>}</AnimatePresence>{notice&&<span role="status">{notice}</span>}</div>;
}
