import {createContext,useContext,useMemo,type ReactNode} from 'react';
import {motion,type MotionValue} from 'framer-motion';
import {sidebarSpring,validateSidebarSpring,type SidebarSpring} from './sidebarSpring';
import {m01ProductionSpring} from './m01Production';

const Parameters=createContext<SidebarSpring|null>(null);
const Completion=createContext<(()=>void)|undefined>(undefined);
const Observation=createContext<MotionValue<number>|undefined>(undefined);
// 实验覆盖与已核验的正式 M01 配置隔离，不从工作台存储读取生产参数。
export function SidebarMotionPreview({value,children,onComplete,offset}:{value:SidebarSpring,children:ReactNode,onComplete?:()=>void,offset?:MotionValue<number>}){
 const validated=useMemo(()=>validateSidebarSpring(value),[value.stiffness,value.damping,value.restDelta]);
 return <Observation.Provider value={offset}><Completion.Provider value={onComplete}><Parameters.Provider value={validated}>{children}</Parameters.Provider></Completion.Provider></Observation.Provider>;
}
export function SidebarSelection({space,reduced}:{space:string,reduced:boolean}){
 const experiment=useContext(Parameters);
 const onComplete=useContext(Completion);
 const offset=useContext(Observation);
 const spring=useMemo(()=>experiment?{...sidebarSpring,...experiment}:m01ProductionSpring,[experiment]);
 if(offset)return <motion.span initial={false} className="sidebar-active" style={{y:offset}}/>;
 return <motion.span initial={false} className="sidebar-active" layoutId={'sidebar-active-'+space} transition={reduced?{duration:0}:spring} onLayoutAnimationComplete={onComplete}/>;
}
