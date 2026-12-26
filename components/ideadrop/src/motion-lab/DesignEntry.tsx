import {NativeDesignSession} from './NativeDesignSession';
import {M04DesignSession} from './M04DesignSession';
import {M07DesignSession} from './M07DesignSession';
import {LabError} from './LabError';
import {useEffect,useState} from 'react';
import {readV2} from './repositoryV2';
import type {MotionOwner} from './modelV2';
import {DesignSession} from './DesignSession';
import {GenericDesignSession} from './GenericDesignSession';
export function DesignEntry({owner,schemeId,onOpen,onSelection}:{owner:MotionOwner,schemeId:string,onSelection:(id:string)=>void,onOpen:(owner:MotionOwner,id?:string)=>void}){
 const [snapshot,setSnapshot]=useState<ReturnType<typeof readV2>|null>(null),[error,setError]=useState('');
 useEffect(()=>{const read=()=>{try{setSnapshot(readV2(localStorage));setError('');}catch(e){setSnapshot(null);setError(String(e));}};read();window.addEventListener('lab-v2-updated',read);window.addEventListener('storage',read);return()=>{window.removeEventListener('lab-v2-updated',read);window.removeEventListener('storage',read);};},[]);
 if(error)return <LabError error={error}/>;if(!snapshot)return null;const data=snapshot.data,schemes=data.schemes.filter(s=>s.owner.kind===owner.kind&&s.owner.id===owner.id),scheme=schemes.find(s=>s.id===schemeId),row=(owner.kind==='project'?data.projects:data.references).find(r=>r.id===owner.id),defaultId=row?('defaultDefinitionId'in row?row.defaultDefinitionId:row.definitionId):null,definition=data.definitions.find(d=>d.id===(scheme?.definitionId??defaultId??schemes[0]?.definitionId));
 if(!row||!definition)return <p role="alert">记录或兼容设计参数规则不存在，请回目录检查。</p>;
 return <><div className="g2d-entry"><label>选择已有设计方案<select aria-label="选择已有设计方案" value={schemeId} onChange={e=>onOpen(owner,e.target.value)}><option value="">默认参数规则入口</option>{schemes.map(s=><option key={s.id} value={s.id}>{s.name} · {data.definitions.find(d=>d.id===s.definitionId)?.motionKind}</option>)}</select></label></div>{definition.motionKind==='NATIVE'?<NativeDesignSession key={definition.id} owner={owner} definition={definition} schemeId={schemeId} onSelection={onSelection}/>:definition.motionKind==='M04'?<M04DesignSession key={definition.id} owner={owner} schemeId={schemeId} onSelection={onSelection}/>:definition.motionKind==='M07'?<M07DesignSession key={definition.id} owner={owner} schemeId={schemeId} onSelection={onSelection}/>:definition.motionKind==='G2D'?<GenericDesignSession key={definition.id} definition={definition} owner={owner} schemeId={schemeId} onOpen={onOpen} onSelection={onSelection}/>:<DesignSession key={definition.id} owner={owner} schemeId={schemeId} onOpen={onOpen} onSelection={onSelection}/>}</>;
}
