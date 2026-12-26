import {forwardRef,type ReactNode} from 'react';
import type {Frame2D} from '../motion-lab/motion2D';
import {style2D} from '../motion-lab/motion2DEngine';
// 生产与真实组件预览共用同一容器；预览内容隔离，不复制业务状态。
export const PageSurface=forwardRef<HTMLDivElement,{frame:Frame2D,children:ReactNode,page?:string,preview?:boolean}>(function PageSurface({frame,children,page,preview=false},ref){return <div ref={ref} className={preview?'page-content page-motion-preview':'page-content'} data-page={page} style={style2D(frame)}>{children}</div>;});
