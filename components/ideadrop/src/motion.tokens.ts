export const motionTokens={
 hold:{mouse:320,touch:400,tolerance:8},
 spring:{shift:{type:'spring',stiffness:300,damping:34,restDelta:.5},settle:{type:'spring',stiffness:260,damping:28},follow:{type:'spring',stiffness:520,damping:42,mass:.7}},
 timing:{shift:.32,ghost:.24,reject:.28,tooltip:.24,tooltipDelay:260,sidebar:.46,labelIn:.28,labelOut:.22,labelDelay:.08,drawer:.5,hover:.28,press:.2,space:.48,content:.38,navigateOut:.18,dialog:.42,morph:.54,settle:.36,menu:.3,save:.42,persist:400},
 ease:{sidebar:[.45,0,.2,1],out:[.45,0,.2,1],inOut:[.45,0,.2,1]},
 geometry:{expanded:240,collapsed:64,row:180,gap:16,edge:80,maxScroll:12},
 opacity:{other:.55,target:.25,ghost:.6},
} as const;
if(typeof document!=='undefined'){
 const style=document.documentElement.style;
 for(const [name,value]of Object.entries(motionTokens.timing))if(name!=='persist'&&name!=='tooltipDelay')style.setProperty('--motion-'+name,String(value)+'s');
 style.setProperty('--sidebar-ease','cubic-bezier('+motionTokens.ease.sidebar.join(',')+')');
 style.setProperty('--motion-ease','cubic-bezier('+motionTokens.ease.inOut.join(',')+')');
}
