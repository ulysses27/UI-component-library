import {canonical,emptyRepository,freezeDeep,validateRepository,type LabRepository} from './model.ts';
export const repositoryKey='ideadrop.motionLab.repository.v1';
export type LabStorage=Pick<Storage,'getItem'|'setItem'>;
export function readRepository(storage:LabStorage){const raw=storage.getItem(repositoryKey);return {raw,data:freezeDeep(raw===null?emptyRepository():validateRepository(JSON.parse(raw)))};}
export function commitRepository(storage:LabStorage,next:LabRepository,expectedRaw:string|null){
 const current=readRepository(storage);if(current.raw!==expectedRaw)throw Error('仓库已变化，请重新检查后重试');
 const checked=validateRepository(next);
 // 历史快照、参数契约、确认与来源记录只能追加，不能删除或原地修改。
 for(const key of ['revisions','definitions','confirmations','imports'] as const){for(const old of current.data[key]){const record=checked[key].find(v=>v.id===old.id);if(!record||canonical(record)!==canonical(old))throw Error('不可修改或删除已保存记录：'+old.id);}}
 const serialized=JSON.stringify(checked);if(serialized.length>5_000_000)throw Error('仓库超过5MB，请先导出或缩减数据');
 // 所有验证完成后仅写一个键，localStorage.setItem失败不会留下部分记录。
 storage.setItem(repositoryKey,serialized);return freezeDeep(checked);
}
