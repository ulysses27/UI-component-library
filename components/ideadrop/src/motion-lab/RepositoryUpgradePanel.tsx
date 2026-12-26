import {LabError} from './LabError';
import {useState} from 'react';
import {previewUpgrade,confirmUpgrade,type UpgradePreview} from './repositoryUpgrade';
export function RepositoryUpgradePanel(){
 const [preview,setPreview]=useState<UpgradePreview|null>(null),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 function inspect(){setPreview(null);setMessage('');try{setPreview(previewUpgrade(localStorage));setError('');}catch(e){setError(String(e));}}
 async function confirm(){if(!preview)return;setBusy(true);try{const data=await confirmUpgrade(localStorage,preview);setPreview(null);setError('');setMessage(`V2升级完成，保留${data.schemes.length}个方案、${data.revisions.length}个版本；A01和P1旧数据未修改`);}catch(e){setError(String(e));}finally{setBusy(false);}}
 return <details><summary>升级旧版资料（保留原数据）</summary><p>只复制A01仓库；原P1操作继续使用旧键。不会自动升级，也不双向同步。此入口不创建参考记录或迁移生产动效。</p>{error&&<LabError error={error}/>}{message&&<p role="status">{message}</p>}<button disabled={busy} onClick={inspect}>查看旧资料升级结果</button>{preview&&<div><p>转换后：{preview.data.schemes.length}个项目归属方案，{preview.data.confirmations.length}条原确认记录。参考特征和默认参数规则未推断。</p><pre aria-label="V2升级预览" style={{maxHeight:240,overflow:'auto',whiteSpace:'pre-wrap',fontSize:11}}>{JSON.stringify(preview.data,null,2)}</pre><button disabled={busy} onClick={()=>void confirm()}>确认升级旧资料</button><button disabled={busy} onClick={()=>setPreview(null)}>取消旧资料升级</button></div>}</details>;
}
