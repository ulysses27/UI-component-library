import {useState} from 'react';
import {validateForDefinition,type Definition,type DesignParameters} from './contracts';
export function EditorActions({definition,value,onReset,disabled=false}:{definition:Definition,value:DesignParameters,onReset:()=>void,disabled?:boolean}){
 const [notice,setNotice]=useState(''),[fallback,setFallback]=useState('');
 async function copy(){setNotice('');setFallback('');try{
  // 这是当前实验的可复制文本，不是保存版本或正式交付格式。
  const text=JSON.stringify({definition,parameters:validateForDefinition(definition,value)},null,2);
  try{if(!navigator.clipboard?.writeText)throw Error('剪贴板不可用');await navigator.clipboard.writeText(text);setNotice('已复制完整参数（实验副本，不是正式交付包）');}
  catch{setFallback(text);setNotice('复制失败：请展开下方参数文本手动复制。当前参数和历史未改变。');}
 }catch{setNotice('当前参数无效，不能复制；请先修正参数。');}}
 return <div className="editor-actions"><div><button type="button" onClick={()=>{onReset();setFallback('');setNotice('已恢复示例，仅改变本次调整；保存版本和确认记录保持不变。');}}>恢复示例参数</button><button type="button" disabled={disabled} onClick={copy}>复制当前参数</button></div><small>恢复只改变本次调整；复制包含隐藏的高级参数及参数规则，不会保存、确认或接入项目。</small>{notice&&<p role="status">{notice}</p>}{fallback&&<details><summary>展开完整参数，手动复制</summary><textarea aria-label="可手动复制的完整参数" readOnly value={fallback}/></details>}</div>;
}
