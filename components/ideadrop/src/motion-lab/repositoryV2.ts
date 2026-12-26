import {canonical,freezeDeep} from './model.ts';
import {emptyV2,validateV2,type RepositoryV2} from './modelV2.ts';
import type {LabStorage} from './repository.ts';
export const v2Key='ideadrop.motionLab.repository.v2';
export type Exclusive=<T>(task:()=>T|Promise<T>)=>Promise<T>;
export const browserExclusive:Exclusive=async task=>{if(typeof window==='undefined'||typeof navigator==='undefined'||!navigator.locks)throw Error('当前环境不支持安全写锁，V2写入已拒绝');return navigator.locks.request(v2Key,{mode:'exclusive'},task);};
export function readV2(storage:LabStorage){const raw=storage.getItem(v2Key);return {raw,data:freezeDeep(raw===null?emptyV2():validateV2(JSON.parse(raw)))};}
// 仅供已持有同源锁的仓库升级使用，公开写入入口为commitV2。
function writeV2UnderLock(storage:LabStorage,next:RepositoryV2,expectedRaw:string|null){
 const current=readV2(storage);if(current.raw!==expectedRaw)throw Error('V2仓库已变化，请重新检查');const checked=validateV2(next);
 for(const key of ['revisions','definitions','confirmations','imports'] as const)for(const old of current.data[key]){const found=checked[key].find(o=>o.id===old.id);if(!found||canonical(found)!==canonical(old))throw Error('不可修改或删除历史记录');}
 if(canonical(checked.confirmations.slice(0,current.data.confirmations.length))!==canonical(current.data.confirmations))throw Error('确认历史只可追加，不能重排');
 if(canonical((checked.deliveries??[]).slice(0,(current.data.deliveries??[]).length))!==canonical(current.data.deliveries??[]))throw Error('交付历史只可追加，不能覆盖、删除或重排');
 for(const old of current.data.schemes){const scheme=checked.schemes.find(s=>s.id===old.id);if(!scheme||canonical(scheme.owner)!==canonical(old.owner)||scheme.definitionId!==old.definitionId)throw Error('已有方案归属与契约不可修改或删除');if(canonical(scheme.reuseSource??null)!==canonical(old.reuseSource??null))throw Error('已有方案复用来源不可修改或删除');}
 if(current.data.upgrade!==null&&canonical(checked.upgrade)!==canonical(current.data.upgrade))throw Error('升级来源不可修改');
 const raw=JSON.stringify(checked);if(raw.length>5_000_000)throw Error('V2仓库超过容量限制');storage.setItem(v2Key,raw);return freezeDeep(checked);
}
export async function commitV2(storage:LabStorage,next:RepositoryV2,expectedRaw:string|null,exclusive:Exclusive=browserExclusive){return exclusive(()=>writeV2UnderLock(storage,next,expectedRaw));}
