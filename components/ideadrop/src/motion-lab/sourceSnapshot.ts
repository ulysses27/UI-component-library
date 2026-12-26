import {canonical,exact} from './model.ts';
import {sha256} from './deliveryHash.ts';
export type SourceFile={path:string,exists:boolean,sha256:string|null,bytes:number,anchors:string[],nativeAnimation:boolean};
export type SourceSnapshot={formatVersion:1,projectId:string,workspaceRoot:string,head:string,branch:string,dirty:boolean,capturedAt:string,files:SourceFile[],dependencies:{name:string,declared:string,installed:string|null}[],digest:string};
export function sealSourceSnapshot(input:Omit<SourceSnapshot,'digest'>|SourceSnapshot):SourceSnapshot{
 const {capturedAt,digest:_digest,...stable}=input as SourceSnapshot;
 return {...stable,capturedAt,digest:sha256(canonical(stable))};
}
export function validateSource(input:unknown):SourceSnapshot{
 const o=exact(input,['formatVersion','projectId','workspaceRoot','head','branch','dirty','capturedAt','files','dependencies','digest']) as unknown as SourceSnapshot;
 if(o.formatVersion!==1||o.projectId!=='ideadrop-workbench'||typeof o.workspaceRoot!=='string'||!o.workspaceRoot||!/^[a-f0-9]{40,64}$/.test(o.head)||typeof o.branch!=='string'||typeof o.dirty!=='boolean'||!Number.isFinite(Date.parse(o.capturedAt))||!Array.isArray(o.files)||!Array.isArray(o.dependencies))throw Error('源码快照格式无效');
 const paths=new Set<string>();for(const f of o.files){exact(f,['path','exists','sha256','bytes','anchors','nativeAnimation']);if(typeof f.path!=='string'||f.path.startsWith('/')||f.path.includes('..')||f.path.includes('\\')||paths.has(f.path)||typeof f.exists!=='boolean'||(f.exists?!/^[a-f0-9]{64}$/.test(f.sha256??''):f.sha256!==null)||!Number.isInteger(f.bytes)||f.bytes<0||!Array.isArray(f.anchors)||f.anchors.some(a=>typeof a!=='string')||typeof f.nativeAnimation!=='boolean')throw Error('源码文件事实无效');paths.add(f.path);}
 const names=new Set<string>();for(const d of o.dependencies){exact(d,['name','declared','installed']);if(typeof d.name!=='string'||names.has(d.name)||typeof d.declared!=='string'||(d.installed!==null&&typeof d.installed!=='string'))throw Error('依赖快照无效');names.add(d.name);}
 if(o.digest!==sealSourceSnapshot(o).digest)throw Error('源码快照校验值不一致');return structuredClone(o);
}
export async function fetchSource():Promise<SourceSnapshot>{const response=await fetch('/__motion-lab/source',{cache:'no-store'});if(!response.ok)throw Error('只读源码检查不可用；请用 Vite 开发入口运行，不能跳过源码检查');return validateSource(await response.json());}
