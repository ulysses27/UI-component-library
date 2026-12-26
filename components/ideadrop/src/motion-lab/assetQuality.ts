export function assetQuality(id:string):{grade:'A'|'B'|'C'|'D',state:string,reason:string}{
 const key=id.replace('project:','');
 if(['M01','M03','M06','M07'].includes(key))return {grade:'A',state:'已有能力，复查通过',reason:'原正式版本保留；本轮浏览器回归及历史交付核验通过，不代表批准更换为新实验。'};
 if(key==='M04')return {grade:'C',state:'等待用户复测',reason:'本机自动检查不能替代用户设备的掉帧复测；B原始260/200ms候选与生产均未修改。'};
 if(key==='M15')return {grade:'D',state:'暂不可适配',reason:'原生拖放影像由浏览器/系统控制，不能确定性暂停或逐帧回放；不更换生产交互。'};
 if(['M21','M22'].includes(key))return {grade:'D',state:'需要架构调整',reason:'MemoryScene的私有时钟/OrbitControls没有公开参数接口；本轮未授权修改该生产类，不能侵入私有成员伪造接入。'};
 if(['M08','M10','M11','M12','M13'].includes(key))return {grade:'C',state:'存在已知问题',reason:'已完成独立参数、保存与隔离预览。生产几何、焦点、碰撞或拖拽状态机尚未适配；连续反向播放目前重启固定测试序列，不能据此验收真实中断行为。'};
 if(key==='M26')return {grade:'B',state:'已有能力，复查通过',reason:'二维编辑与基础/简化预览回归通过，没有绑定生产组件，不能作为生产交付。'};
 if(['M02','M05','M09','M14','M16','M17','M18','M19','M20','M23','M24','M25'].includes(key))return {grade:'B',state:'已完成隔离适配',reason:'参数、历史、独立比较及交互模拟已经测试；未接入生产接口或进行真实组件视觉验收，保持候选，不正式交付。'};
 return {grade:'D',state:'尚未质量检查',reason:'自定义记录没有本轮质检证据，不能推断已适配或可交付。'};
}
