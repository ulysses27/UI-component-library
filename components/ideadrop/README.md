# IdeaDrop 组件与动效设计台

来自 [IdeaDrop 0.6.1](https://github.com/ulysses27/IdeaDrop/tree/d4e895fe3d79c1f0c4db49103d65eb74ce36c381) 的前端快照。点编号读参数，点文件看组件。26 组中 23 组支持调试，M15 依赖原生拖放，M21、M22 依赖三维场景和相机。[机器可读目录](catalog.json)

## 1. 复用入口

1. [侧栏与抽屉](src/sidebar/) · [空间入口、页面及弹窗](src/components/) · [动效配置与 Hooks](src/motion/) · [共享变量](src/motion.tokens.ts)
2. [模块与 AI 卡片](src/modules/) · [网格及拖拽](src/layout/) · [记忆场景](src/memory/) · [页面内组件](src/App.tsx)
3. [编辑器、采样器、预览与历史管理](src/motion-lab/) · [原生参数范围](src/motion-lab/nativeMotion.ts) · [颜色](src/design/) · [基础样式](src/style.css) · [视觉反馈](src/visual.css) · [响应布局](src/modular.css)

## 2. 本地打开

在本目录使用 Node.js 24 和 npm 11 执行

    npm ci
    npm run motion-lab

访问 http://127.0.0.1:5197/motion-lab.html ，进入「动效资产总览」。独立端口隔离旧版浏览器记录。按页面提示登记项目、准备候选后调试。运行 npm run build 可构建预览，源码快照检查依赖本地开发服务。此处仅提供前端，桌面文件读写与完整业务请到原项目运行。组件保留原项目相对依赖，复制前检查样式、上下文和事件绑定。

### 首次使用

1. 新浏览器初始可编辑数为 0。点击「登记全量资产」。
2. 点击「导出完整工作台备份」，再点「核验已下载备份」选择刚下载的 JSON。请勿将个人备份提交到 GitHub。
3. 点击「准备17项隔离适配候选」。
4. 依次选择 M01、M03、M04、M06、M07、M26，对未准备的项目点击「准备已有设计入口」。刷新后应显示 23 项可编辑。此为编辑能力数量，不能作为生产验收结果。

## 3. 参数如何选

1. 优先读 production 或对应实现。duration 采用秒，durationMs、delayMs 采用毫秒。M01 与 M02 正式值分别为 470ms、552ms，旧设计台摘要和历史对照中的 450ms、460ms 不适用于正式侧栏。
2. historicalComparisons 保存 D 阶段 69 套历史对照。labAdapter 记录可调字段及范围，designCandidates 保留 M03、M04 原候选。它们不会自动写入浏览器，也不代表批准上线。M04 右侧候选与正式左侧抽屉不同。
3. 项目参数只适用于本快照，未替换组件库通用时长与减动规则。跨项目复用时遵循根目录 AGENTS.md。设备、几何、交互限制见每项 limits。

## 4. 逐组索引

| 编号 | 动效 | 触发 | 参数与效果 | 编辑 | 源码 |
|---|---|---|---|---|---|
| [M01](parameters/M01.json) | 侧栏选中块滑动 | 选择导航 | 470ms，无回弹，沿用共享布局选中块 | 可调 | [SidebarItem.tsx](src/sidebar/SidebarItem.tsx) · [SidebarSelection.tsx](src/motion/SidebarSelection.tsx) · [Preview.tsx](src/motion-lab/Preview.tsx) · [m01Production.ts](src/motion/m01Production.ts) |
| [M02](parameters/M02.json) | 侧栏展开与收起 | 折叠/展开 | 552ms，64↔240px；顶部导航仍为460ms | 可调 | [Sidebar.tsx](src/sidebar/Sidebar.tsx) · [m02Production.ts](src/motion/m02Production.ts) |
| [M03](parameters/M03.json) | 侧栏标签与提示 | 折叠/展开/悬停/焦点 | 标签X -8↔0；480ms；展开延迟80ms；Tooltip260ms后出现 | 可调 | [SidebarItem.tsx](src/sidebar/SidebarItem.tsx) · [Motion2DPreview.tsx](src/motion-lab/Motion2DPreview.tsx) · [m03Production.ts](src/motion/m03Production.ts) |
| [M04](parameters/M04.json) | 手机导航抽屉 | 手机导航打开/关闭 | 生产500ms左侧；右侧候选B主体260/200ms，遮罩180/220ms | 可调 | [Sidebar.tsx](src/sidebar/Sidebar.tsx) · [M04Preview.tsx](src/motion-lab/M04Preview.tsx) |
| [M05](parameters/M05.json) | 顶部空间选中滑块 | 切换个人/AI空间 | 480ms；translateX百分比依赖容器，不猜测像素 | 可调 | [SpaceNavigation.tsx](src/components/SpaceNavigation.tsx) |
| [M06](parameters/M06.json) | 页面进入与退出 | 页面导航 | 340ms；Y10→0；透明0→1；无回弹 | 可调 | [usePageMotion.ts](src/motion/usePageMotion.ts) · [Motion2DPreview.tsx](src/motion-lab/Motion2DPreview.tsx) · [m06Production.ts](src/motion/m06Production.ts) |
| [M07](parameters/M07.json) | 详情弹窗进入与关闭 | 打开/关闭详情 | R2主体440/260ms；遮罩300/280ms；四组内容260ms/延迟60/间隔22 | 可调 | [M07Surface.tsx](src/components/M07Surface.tsx) · [M07Preview.tsx](src/motion-lab/M07Preview.tsx) · [m07Production.ts](src/motion/m07Production.ts) |
| [M08](parameters/M08.json) | 添加按钮形变为面板 | 添加类按钮打开/关闭 | 540ms；按钮实测矩形→面板；圆角24；内容280/140ms | 可调 | [DialogSurface.tsx](src/components/DialogSurface.tsx) |
| [M09](parameters/M09.json) | 保存加载与成功反馈 | 保存开始/结束 | 宽150→44px；save420ms；旋转900ms循环；描边30→0 | 可调 | [style.css](src/style.css) |
| [M10](parameters/M10.json) | 模块拿起与跟随 | 长按卡片并移动 | 跟随刚度520/阻尼42/质量0.7；抬高scale1.02 | 可调 | [GridCanvas.tsx](src/layout/GridCanvas.tsx) |
| [M11](parameters/M11.json) | 模块让位重排 | 卡片经过/重排 | shift320ms；实测网格位置 | 可调 | [GridCanvas.tsx](src/layout/GridCanvas.tsx) |
| [M12](parameters/M12.json) | 模块占位与淡化 | 开始拖动/目标经过 | 其他0.55；目标0.25；占位0.6；ghost240ms | 可调 | [GridCanvas.tsx](src/layout/GridCanvas.tsx) |
| [M13](parameters/M13.json) | 落位与无效归位 | 松手/无效落点 | settle360ms；reject280ms；X[0,-6,4,0] | 可调 | [useBentoDrag.ts](src/layout/dnd/useBentoDrag.ts) |
| [M14](parameters/M14.json) | 边缘自动滚动 | 卡片靠近窗口边缘 | 边缘80px；最高12px/帧；速度依指针位置 | 可调 | [useBentoDrag.ts](src/layout/dnd/useBentoDrag.ts) |
| [M15](parameters/M15.json) | 个人首页模块排序 | 个人首页排序 | shift320ms；原生拖放影像由浏览器管理 | 受限 | [App.tsx](src/App.tsx) |
| [M16](parameters/M16.json) | 点击悬停与焦点反馈 | 悬停/按下/聚焦 | press200ms；hover280ms；按下Y1px/scale.985；卡片悬停Y-2px | 可调 | [visual.css](src/visual.css) |
| [M17](parameters/M17.json) | 菜单与悬停预览 | 打开菜单/悬停内容 | 300ms；Y7→0；透明0→1 | 可调 | [visual.css](src/visual.css) |
| [M18](parameters/M18.json) | 消息提示与投放托盘 | 消息出现/投放托盘出现 | 消息380ms Y14；托盘420ms Y12；托盘X固定-50% | 可调 | [visual.css](src/visual.css) |
| [M19](parameters/M19.json) | 勾选与主题过渡 | 切换主题/勾选 | 背景420ms；颜色280ms；对勾透明/scale .7→1 | 可调 | [visual.css](src/visual.css) |
| [M20](parameters/M20.json) | 陪伴球呼吸与眨眼 | 球体闲置 | 呼吸4s；眨眼6s；具体形变见源码，不转换为单次方案 | 可调 | [style.css](src/style.css) |
| [M21](parameters/M21.json) | 记忆空间布局变换 | 切换记忆树/球/宇宙 | 850ms；三次缓入缓出；三维坐标由图数据生成 | 受限 | [MemoryScene.ts](src/memory/MemoryScene.ts) |
| [M22](parameters/M22.json) | 记忆空间相机运动 | 旋转/缩放/复位 | dt<=.05；复位指数因子6；autoRotateSpeed .2 | 受限 | [MemoryScene.ts](src/memory/MemoryScene.ts) |
| [M23](parameters/M23.json) | 记忆显示选项浮层 | 打开记忆显示选项 | 300ms；Y6→0；scale.98→1；透明0→1 | 可调 | [memory.css](src/memory/memory.css) |
| [M24](parameters/M24.json) | 设计台曲线选择反馈 | 选择曲线卡片/拖动控制点 | 250ms ease-in-out；背景/边框/阴影；控制点X0～1/Y-2～2 | 可调 | [editorUX2.css](src/motion-lab/editorUX2.css) |
| [M25](parameters/M25.json) | 设计台M03手机外壳切换 | M03体验中的手机导航开关 | 500ms；240px固定外壳；非生产抽屉 | 可调 | [m03.css](src/motion-lab/m03.css) |
| [M26](parameters/M26.json) | 设计台二维参考图形 | 播放/暂停/逐帧/交错 | 位移、缩放、旋转、透明度、延迟、缓动/弹簧；默认值来自default2D，不对应生产控件 | 可调 | [Motion2DPreview.tsx](src/motion-lab/Motion2DPreview.tsx) |
