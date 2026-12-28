import { docs, pages, projects, questions, sites } from './content'
import type { IconName } from './icons'
import { defaultPrompts, effects, type Prompt } from './prompts'

export type Page = (typeof pages)[number][0]
export type Panel =
  | 'search'
  | 'quick'
  | 'addPrompt'
  | { editPrompt: Prompt }
  | { removePrompt: Prompt }
  | 'notes'
  | 'addProject'
  | 'organize'
  | 'pins'
  | 'recent'
  | 'clearHistory'
  | { removeProject: string }
  | { removeNote: string }
export type Category = '文稿' | '项目' | '工具'
export type Entry = {
  id: string
  name: string
  page: Page
  group: string
  description: string
  icon: IconName
  category: Category
  url?: string
  body?: string
  example?: string
  prompt?: Prompt
  created?: number
  source?: string
}
export type Note = { text: string; id: number; source: string }
export type Project = { name: string; url: string }
export type Visit = { id: string; when: number }
export type Data = {
  notes: Note[]
  prompts: Prompt[]
  projects: Project[]
  tools: string[]
  drafts: Record<string, string>
  recent: Visit[]
  samples: boolean
}

export const quiz: Entry[] = questions.map(
  ([tag, topic, name, body, example], index) => ({
    id: 'answer:' + index,
    name,
    page: 'interview',
    group: '练习题',
    category: '文稿',
    icon: 'interview',
    description: tag + ' · ' + topic,
    body,
    example,
  }),
)
export const articles: Entry[] = docs.map(
  ([name, group, icon, body], index) => ({
    id: 'doc:' + index,
    name,
    page: group === '面试笔记' ? 'interview' : 'library',
    group,
    category: '文稿',
    icon,
    description: body.split('\n')[0],
    body,
  }),
)
export const tools: Entry[] = [
  ...sites.map(([name, url]): Entry => ({
    id: 'site:' + name,
    name,
    url,
    page: 'resource',
    category: '工具',
    group: '常用网站',
    description: new URL(url).hostname.replace(/^www\./, ''),
    icon: 'tool',
  })),
  {
    id: 'countText',
    name: '字数统计',
    description: '统计字符与非空字符',
    category: '工具',
    group: '工具箱',
    page: 'toolbox',
    icon: 'file',
  },
  {
    id: 'json',
    name: 'JSON 格式化',
    description: '检查并整理 JSON 缩进',
    category: '工具',
    group: '工具箱',
    page: 'toolbox',
    icon: 'tool',
  },
]
export const builtIn = projects.map(([name, url]) => ({ name, url }))
export function promptEntry(prompt: Prompt): Entry {
  return {
    id: prompt.id,
    name: prompt.name,
    body: prompt.body,
    page: 'prompts',
    group: '提示词库',
    category: '文稿',
    icon: 'ai',
    description: effects[prompt.effect],
    prompt,
  }
}
export function projectEntry({ name, url }: Project): Entry {
  return {
    id: 'project:' + url,
    name,
    url,
    page: 'projects',
    category: '项目',
    group: '项目空间',
    description: new URL(url).hostname,
    icon: 'link',
  }
}
export function noteEntry({ text, id, source }: Note): Entry {
  const [first, ...rest] = text.split('\n')
  return {
    id: 'note:' + id,
    name: first.slice(0, 65),
    page: 'library',
    category: '文稿',
    group: '随手记',
    icon: 'note',
    description: rest.join(' ').trim() || source,
    body: text,
    created: id,
    source,
  }
}
export function parseUrl(s: string) {
  try {
    const url = new URL(s)
    if (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      return url.href
  } catch {
    return
  }
}
export const storageKey = 'workstation.v1'
const initialData: Data = {
  notes: [],
  prompts: defaultPrompts,
  projects: [],
  tools: tools.slice(0, 4).map((t) => t.id),
  drafts: {},
  recent: [],
  samples: true,
}
export function load() {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return { data: initialData, failed: false }
    const data: Data = JSON.parse(stored)
    if (data.prompts === undefined) data.prompts = defaultPrompts
    if (
      !data.prompts.every(
        (p) =>
          typeof p.id === 'string' &&
          p.id.startsWith('prompt:') &&
          typeof p.name === 'string' &&
          p.name.trim() &&
          typeof p.body === 'string' &&
          p.body.trim() &&
          Object.hasOwn(effects, p.effect),
      ) ||
      !data.projects.every(
        (x) =>
          typeof x.name === 'string' &&
          typeof x.url === 'string' &&
          parseUrl(x.url),
      ) ||
      !data.notes.every(
        (n) =>
          Number.isFinite(n.id) &&
          typeof n.text === 'string' &&
          typeof n.source === 'string',
      ) ||
      !data.tools.every((x) => typeof x === 'string') ||
      !data.recent.every(
        (r) => typeof r.id === 'string' && Number.isFinite(r.when),
      ) ||
      typeof data.drafts !== 'object' ||
      !Object.values(data.drafts).every((v) => typeof v === 'string') ||
      typeof data.samples !== 'boolean'
    )
      throw Error('Invalid workspace')
    return { data, failed: false }
  } catch {
    return { data: initialData, failed: true }
  }
}
export function visited(old: Visit[], id: string): Visit[] {
  return [{ id, when: Date.now() }, ...old.filter((v) => v.id !== id)].slice(
    0,
    50,
  )
}
export function clock(t: number) {
  return new Date(t).toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
export function relativeTime(t: number, now: number) {
  const date = new Date(t),
    delta = Math.max(0, now - t)
  if (delta < 60000) return '刚刚'
  if (delta < 3600000) return Math.floor(delta / 60000) + ' 分钟前'
  if (date.toDateString() === new Date(now).toDateString())
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  return date.getMonth() + 1 + '月' + date.getDate() + '日'
}
