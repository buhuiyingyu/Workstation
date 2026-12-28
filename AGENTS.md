# Workstation 项目协作指南

本指南适用于整个 Workstation 仓库。默认用中文沟通。项目是独立的个人工作台。UIUX Lab 仅保留[普通外链](https://buhuiyingyu.github.io/uiux-lab/)，不内嵌组件库、主题预览、配置台或导出工具，不作为首页视觉重点。

## 按任务选择设计技能

根据用户要解决的问题主动选择主技能，先读对应的 `SKILL.md`，再按需读取相关参考文件。用户明确点名技能时按其要求使用。纯逻辑、依赖、Git、构建等与界面无关的任务默认跳过设计技能。

### Interface Design · 产品布局与交互

主技能 `$interface-design`，入口 [Interface Design](.agents/skills/interface-design/SKILL.md)。

- 工作台、工具页、题库、表格、表单、设置和组件交互默认由它主导。
- 先明确用户的主要任务，再确定导航、信息层级、内容密度、主操作和窄屏布局。按需覆盖加载、空数据、失败重试、禁用和键盘操作。

### Taste Skill · 视觉方向与辨识度

主技能 `$design-taste-frontend`，入口 [Taste Skill](.agents/skills/design-taste-frontend/SKILL.md)。

- 用于首页视觉探索、项目封面、作品展示、实验室入口和用户明确要求的风格重设计。
- 围绕真实内容选择构图、字体层级、图形或图片，突出一个视觉重点。已有布局和交互得到确认时，保留它们。避免给每个区域重复套用渐变、图标和等大卡片。

### Impeccable · 界面审查与精修

主技能 `$impeccable`，入口 [Impeccable](.agents/skills/impeccable/SKILL.md)。

- 评审用 `critique`，可访问性、响应式和性能检查用 `audit`。仅评审时按影响列出问题、位置和建议，不改文件。
- 精修用 `polish`，排版用 `typeset`，间距与对齐用 `layout`，动效用 `animate`。局部优化保留原有功能、文案和视觉方向。

## 多技能协作

- 新建工作台首页时，先用 Interface Design 确定主要任务和操作路径，再按需用 Taste Skill 探索视觉方向，最后用 Impeccable 检查实际渲染效果。
- 单项任务只走相关步骤。例如调整题库筛选交互用 Interface Design，重做项目封面用 Taste Skill，修正按钮对齐用 Impeccable。不要让三个技能分别重做整页。
- 用户只要方案、线框或讨论时，直接在对话中交付。线框默认用 Markdown 代码块绘制，除非用户另有要求，不创建文件或修改代码。

## 项目设计约束

- 以用户当前明确要求为准。原实验室的品牌、组件与布局不再约束工作台。不要沿用已撤下的首页样稿，也不要主动加入个人简历、联系方式或「关于我」。
- 项目以 shadcn/ui 为基础 UI 组件库。默认使用组件的原生样式和内置变体，不额外编写样式规则覆盖其外观。自定义组件可按需设计样式。
- 全局默认隐藏页面和所有可滚动区域的滚动条，保留鼠标滚轮、触控和键盘等正常滚动功能。
- 保持入口简洁，优先复用工作台已有的控件和交互。保留可见的键盘焦点。

## 验证与交付

- 在仓库根目录使用 `pnpm dev`，从 `/Workstation/` 进入。界面改动后检查桌面和窄屏布局，实际走通主操作。涉及动效时检查减少动态效果偏好。
- 按改动运行 `pnpm lint`、`pnpm format:check` 和 `pnpm build`。构建包含 TypeScript 检查。
- 说明实际改动、验证结果和未验证项。保持任务范围，保留用户已有改动。
