export const questions = [
  [
    '产品经理',
    '需求分析',
    '如何判断一个用户需求，是否值得投入研发资源？',
    '先找到需求背后的任务，核对出现频率、受影响的人群和现有替代办法。再比较不做的代价与研发、维护的成本。',
    '例如，用户希望批量导出报表。先观察他们每周导出几次，哪些步骤重复，再用一个合并下载原型检验实际节省的时间。',
  ],
  [
    '交互设计',
    '设计决策',
    '如何向团队解释你为什么删掉一个功能入口？',
    '先回到用户路径，解释入口与主要任务的关系。区分功能无价值和入口位置不合理。',
    '比较调整前后的任务完成率与查找时间，保留可发现的替代路径。',
  ],
  [
    'AI 产品',
    '效果评估',
    '怎样验证一款问答助手给出的答案可靠？',
    '准备来自实际任务的脱敏题目，覆盖能回答、缺失信息、来源冲突等情况。',
    '将检索与回答分开检查，逐条核对引用、结论和拒答理由，再对高风险错误进行人工复核。',
  ],
] as const
export const docs = [
  [
    '产品经理面试复盘：需求优先级',
    '面试笔记',
    'interview',
    '回答时先给出结论，再展示做选择时使用的证据。\n\n可以先区分硬性截止时间和期望时间，了解延迟对用户的实际影响。最后给出取舍和重新评估的条件。',
  ],
  [
    'AI 产品调研方法与访谈提纲',
    '知识库',
    'file',
    '先让受访者回忆最近一次真实操作，询问在哪一步用到了 AI。\n\n追问：哪些回答需要人工确认？如果助手明天无法使用，哪些工作会受影响？',
  ],
  [
    '需求评审前的检查清单',
    '知识库',
    'book',
    '核对用户、任务、数据口径和交付范围。\n\n检查首次访问、无权限、加载失败与长文本。为每条主路径写一条可执行的验收条件。',
  ],
  [
    '如何讲清楚一次项目取舍',
    '面试笔记',
    'interview',
    '挑一个自己参与的项目，说明限制条件、备选方案、最终选择和后果。\n\n避免只谈流程，指出一条真正影响选择的用户证据。',
  ],
] as const
export const sites = [
  ['Figma', 'https://www.figma.com/'],
  ['Notion', 'https://www.notion.so/'],
  ['GitHub', 'https://github.com/'],
  ['ChatGPT', 'https://chatgpt.com/'],
  ['MDN', 'https://developer.mozilla.org/zh-CN/'],
  ['飞书', 'https://www.feishu.cn/'],
] as const
export const projects = [
  ['UIUX Lab', 'https://buhuiyingyu.github.io/uiux-lab/'],
  ['Workstation', 'https://github.com/buhuiyingyu/Workstation'],
] as const
export const pages = [
  ['home', 'home', '工作台'],
  ['projects', 'link', '项目空间'],
  ['interview', 'interview', '面试笔记'],
  ['library', 'book', '知识库'],
  ['prompts', 'ai', '提示词库'],
  ['toolbox', 'tool', '工具箱'],
  ['resource', 'bookmark', '资源库'],
] as const
