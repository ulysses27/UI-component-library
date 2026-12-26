import {createState,validateState} from './domain.mjs';
// 浏览器使用同一界面与本地数据；仅桌面壳具备本机路径与应用启动能力。
if(!window.desktop){
 const unsupported=async()=>{throw new Error('此操作需要桌面版，浏览器不能读取本机应用或原文件路径。');};
 const key='ideadrop.browser.data.v1';
 window.desktop={
  load:async()=>{const raw=localStorage.getItem(key);return raw?validateState(JSON.parse(raw)):createState();},
  save:async(value:any)=>{localStorage.setItem(key,JSON.stringify(validateState(value)));return true;},
  backup:async(value:any)=>{const blob=new Blob([JSON.stringify(validateState(value),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='IdeaDrop-备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;},
  restore:async()=>new Promise(resolve=>{const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{try{const file=input.files?.[0];if(!file){resolve(null);return;}const value=validateState(JSON.parse(await file.text()));if(confirm('恢复将替换浏览器中的工作台数据，继续？')){localStorage.setItem(key,JSON.stringify(value));resolve(value);}else resolve(null);}catch(e){alert(String(e));resolve(null);}};input.oncancel=()=>resolve(null);input.click();}),
  files:unsupported,dropFiles:unsupported,open:unsupported,preview:unsupported,pickApp:unsupported,launch:unsupported,detect:unsupported,
  dataPath:async()=> '当前浏览器的本地存储；请使用备份功能导出。',
  notify:async(text:string)=>{if('Notification'in window&&Notification.permission==='granted')new Notification('IdeaDrop 工作台',{body:text});},
  onClose:()=>()=>{},closeReady:()=>{},
 };
}
