import {createContext,useContext,useEffect,useMemo,useReducer,useRef,useState,type ReactNode} from 'react';
import {defaults,insertAt,mergeLayout} from './model.mjs';
import {motionTokens} from '../motion.tokens';
export type ModuleSize='1x1'|'2x1'|'2x2'|'1x2';
export type LayoutItem={id:string,size:ModuleSize,allowedSizes:ModuleSize[]};
export type Layout={version:1,columns:4,items:LayoutItem[],updatedAt:number};
const key='ideadrop.layout.v1';
type Action={type:'replace',layout:Layout}|{type:'move',id:string,index:number}|{type:'resize',id:string,size:ModuleSize};
function reducer(state:Layout,action:Action):Layout{
 if(action.type==='replace')return action.layout;
 if(action.type==='move')return {...state,items:insertAt(state.items,action.id,action.index),updatedAt:Date.now()};
 return {...state,updatedAt:Date.now(),items:state.items.map(i=>i.id===action.id&&i.allowedSizes.includes(action.size)?{...i,size:action.size}:i)};
}
const Context=createContext<any>(null);
export function LayoutProvider({children,catalog}:{children:ReactNode,catalog:LayoutItem[]}){
 const base=useMemo(()=>({...defaults(),items:catalog}) as Layout,[catalog]);
 const [error,setError]=useState('');
 const [layout,dispatch]=useReducer(reducer,base,(initial)=>{
  try{const raw=localStorage.getItem(key);if(!raw)return initial;const data=JSON.parse(raw);if(data.version!==1){localStorage.setItem('ideadrop.layout.backup',raw);return initial;}return mergeLayout(data,initial) as Layout;}
  catch{try{localStorage.setItem('ideadrop.layout.backup',localStorage.getItem(key)||'');}catch{}return initial;}
 });
 const latest=useRef(layout);latest.current=layout;
 useEffect(()=>{dispatch({type:'replace',layout:mergeLayout(latest.current,base) as Layout});},[base]);
 useEffect(()=>{const reset=()=>{if(window.confirm('恢复默认模块顺序与尺寸？内容和 AI 任务不会改变。'))dispatch({type:'replace',layout:{...base,updatedAt:Date.now()}});};window.addEventListener('ideadrop:layout-reset',reset);return()=>window.removeEventListener('ideadrop:layout-reset',reset);},[base]);
 useEffect(()=>{const save=()=>{try{localStorage.setItem(key,JSON.stringify(latest.current));setError('');}catch{setError('布局未能保存在本机，请检查存储空间。当前布局仍保留。');}};const timer=setTimeout(save,motionTokens.timing.persist);const flush=()=>save();window.addEventListener('beforeunload',flush);return()=>{clearTimeout(timer);window.removeEventListener('beforeunload',flush);};},[layout]);
 useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key!==key||!e.newValue)return;try{const incoming=JSON.parse(e.newValue);if(incoming.version===1&&incoming.updatedAt>latest.current.updatedAt)dispatch({type:'replace',layout:mergeLayout(incoming,base) as Layout});}catch{}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[base]);
 const value=useMemo(()=>({layout,error,move:(id:string,index:number)=>dispatch({type:'move',id,index}),resize:(id:string,size:ModuleSize)=>dispatch({type:'resize',id,size}),reset:()=>{if(window.confirm('恢复默认模块顺序与尺寸？内容和 AI 任务不会改变。'))dispatch({type:'replace',layout:{...base,updatedAt:Date.now()}});}}),[layout,error,base]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useLayout(){const value=useContext(Context);if(!value)throw Error('模块布局未初始化');return value as {layout:Layout,error:string,move:(id:string,index:number)=>void,resize:(id:string,size:ModuleSize)=>void,reset:()=>void};}
