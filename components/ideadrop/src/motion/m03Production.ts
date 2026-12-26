// 来自已确认、已核验的M03候选A R1；不读取工作台运行时数据。
export const m03ProductionSource=Object.freeze({
 schemeId:'scheme:94a11edf-9069-4f45-b8ae-e1833cb91148',
 revisionId:'revision:00137b5e-e34e-45bc-9136-15b869b31108',
 confirmationId:'confirmation:835085cb-9caa-42e1-baa6-35d0946bd0ea',
 deliveryId:'delivery:e9511fd5-9b10-4869-a680-74d6e05d329f',
 contentHash:'acdc008ded4014e9142bdec8729259f97f4e3c2c7798d0e0e2f78ded05f776a5'
});
export function m03LabelAnimation(collapsed:boolean,reduced:boolean){
 return {
  animate:{opacity:collapsed?0:1,x:collapsed?-8:0},
  // 与候选交互演练一致：退出反向播放，不再等待进入延迟；同时显示所有导航标签。
  transition:{duration:reduced?0:.48,delay:reduced||collapsed?0:.08,ease:[.45,0,.2,1] as [number,number,number,number]}
 };
}
