import {Paperclip,Plus} from 'lucide-react';
export default function InboxModule({files,onImport,onSelect}:{files:any[],onImport:()=>void,onSelect:(item:any)=>void}){
 return <div className="inbox-module"><button className="module-import" onClick={onImport}><Plus size={20}/><span>关联照片或文档</span></button>{files.slice(-3).reverse().map(file=><button className="module-file" key={file.id} onClick={()=>onSelect(file)}><Paperclip size={13}/><span>{file.title}</span></button>)}<small>{files.length?`已关联 ${files.length} 个文件`:'只关联原件，不移动文件'}</small></div>;
}
