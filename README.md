# My UI Component Library

个人 UI 组件与动效偏好库。给任何 AI 助手读的：做新空间/网页/App 界面时，先读本仓库，按这里的组件和动效规范落地，不要再去全网找组件、不要平铺一堆胶囊标签。

## 给 AI 的使用顺序

1. 先读 `AGENTS.md`（硬规则）和 `tokens/tokens.css`（设计变量）。
2. 按需求查 `components/` 下对应组件文档，里面有结构、动效参数、代码片段入口。
3. 参考 `spaces/` 三个已上线空间的实际组合方式（健身饮食 / AICG空间 / GitHub项目雷达）。
4. 第三方组件库只引用链接和用法（见 `components/third-party.md`），不要把它们的代码整包抄进项目；借鉴动效参数、用项目现有技术栈复刻。

## 组件清单

| 组件 | 文件 | 用途 |
|---|---|---|
| 液态玻璃底部导航（可拖动透镜） | `components/liquid-glass-tabbar.md` | 移动端底部导航，当前首选 |
| 深色玻璃悬浮胶囊导航 | `components/glass-capsule-nav.md` | 顶部/底部主导航，主入口精简、子分类展开 |
| 剩余热量圆环（Hero 指标） | `components/calorie-ring.md` | 单个核心指标做视觉主角 |
| 肌肉恢复曲线 | `components/recovery-curve.md` | 训练后酸痛/恢复状态可视化 |
| 卡片交错入场 + 数字滚动 | `components/motion-basics.md` | 所有空间的通用动效基线 |
| [IdeaDrop 组件与动效设计台](components/ideadrop/README.md) | [26 组参数索引](components/ideadrop/catalog.json) | 侧栏、抽屉、页面、弹窗、拖拽、状态反馈与三维记忆场景 |
| 第三方组件库索引 | `components/third-party.md` | oil-ui / liquid-glass / kubai-icons / LiquidUI / IronM / Bodylang |

## 审美方向（一句话）

灰色/深色玻璃拟态悬浮胶囊导航（半透明模糊、细高光描边），主入口精简、子分类展开式；英文内容自动翻译成中文说明；动效克制但有手感（弹簧、按压反馈、选中态滑动）。
