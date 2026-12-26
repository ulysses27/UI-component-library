// 用户于2026-11-03在E1确认470毫秒、无回弹；本次授权接入共享生产配置。
// 使用原生时长弹簧，不以观察倍率加速；工作台和M03默认值保持原样。
export const m01ProductionSpring=Object.freeze({type:'spring' as const,duration:.47,bounce:0});
export const m01ProductionSource=Object.freeze({
 kind:'user-approved-adjustment',durationMs:470,bounce:0,
 decisionDate:'2026-11-03',decisionSource:'docs/motion/E/E1-adoption-decisions.json',parameterVersion:'M01-E1-user-20261103-470ms-bounce0',
 previousRevisionId:'revision:c4edc1be-2a77-4315-8396-ed6caf28258e',
 previousDeliveryId:'delivery:b1bbc231-f774-4e82-a852-f6b0ea77c4e2',
});
