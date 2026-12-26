import {motionTokens} from '../motion.tokens.ts';

// 用户E1确认的桌面侧栏宽度参数，尺寸继续来自共享几何令牌。
export const m02ProductionParameters=Object.freeze({
 durationMs:552,
 collapsedWidth:motionTokens.geometry.collapsed,
 expandedWidth:motionTokens.geometry.expanded,
});
export const m02ProductionSource=Object.freeze({
 decisionDate:'2026-11-03',
 decisionSource:'docs/motion/E/E1-adoption-decisions.json',
 parameterVersion:'M02-E1-user-20261103-552ms-64-240px',
});
