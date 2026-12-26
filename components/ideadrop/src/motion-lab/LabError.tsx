import {explainError} from './uiText';
export function LabError({error}:{error:string}){return <div role="alert" className="lab-error"><p>{explainError(error)}</p><details><summary>查看详细原因（可复制给 Codex）</summary><pre className="ux-technical">{error}</pre></details></div>;}
