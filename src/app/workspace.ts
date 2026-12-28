import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  articles,
  builtIn,
  load,
  noteEntry,
  projectEntry,
  promptEntry,
  quiz,
  storageKey,
  tools,
  visited,
} from './model'
import type { Data, Entry, Page, Panel } from './model'
import type { Prompt } from './prompts'
import { useTheme } from './theme'

export function useWorkspaceState() {
  const [initial] = useState(load)
  const [data, setData] = useState(initial.data)
  const [panel, show] = useState<Panel | null>(null)
  const [page, setPage] = useState<Page>('home')
  const [detail, setDetail] = useState(false)
  const [focus, setFocus] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [question, setQuestion] = useState(0)
  const [selected, setSelected] = useState<Partial<Record<Page, string>>>({})
  const [message, setMessage] = useState('')
  const theme = useTheme(notify)
  const timer = useRef<number>(0)
  const [unsaved, setUnsaved] = useState(false)
  const [filter, setFilter] = useState(0)
  const [raw, setRaw] = useState('')
  const [countText, setCountText] = useState('')
  const savedNotes = data.notes.map(noteEntry)
  const prompts = data.prompts.map(promptEntry)
  const links = [...builtIn, ...data.projects].map(projectEntry)
  const items = [
    ...savedNotes,
    ...prompts,
    ...articles,
    ...quiz,
    ...tools,
    ...links,
  ]
  const catalog = new Map(items.map((item) => [item.id, item]))
  const isSample = !data.recent.length && data.samples
  const recents = isSample
    ? articles.map((item) => ({ item, when: 0 }))
    : data.recent.flatMap((v) => {
        const item = catalog.get(v.id)
        return item ? [{ item, when: v.when }] : []
      })
  const shelves: Record<Page, Entry[]> = {
    home: [],
    projects: links,
    interview: [...quiz, ...articles.filter((a) => a.page === 'interview')],
    library: [...savedNotes, ...articles],
    prompts,
    toolbox: tools.filter((t) => !t.url),
    resource: tools.filter((t) => t.url),
  }
  const current =
    shelves[page].find((item) => item.id === selected[page]) || shelves[page][0]
  function notify(text: string) {
    setMessage(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2500)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function change(patch: Partial<Data>, keepInMemory = false) {
    const next = { ...data, ...patch }
    try {
      if (initial.failed) throw Error('Read failed')
      localStorage.setItem(storageKey, JSON.stringify(next))
      setUnsaved(false)
    } catch {
      notify('未能保存，请检查浏览器存储权限或剩余空间。')
      if (!keepInMemory) return false
      setUnsaved(true)
    }
    setData(next)
    return true
  }
  function record(item: Entry) {
    setFilter(0)
    change({ recent: visited(data.recent, item.id) }, true)
  }
  function go(next: Page, item?: Entry, reveal = false) {
    show(null)
    if (page !== next) {
      setFocus(false)
      window.scrollTo(0, 0)
    }
    setPage(next)
    setDetail(Boolean(item))
    setExpanded(reveal)
    if (item) {
      setSelected((prev) => ({ ...prev, [next]: item.id }))
      if (item.id.startsWith('answer:')) setQuestion(quiz.indexOf(item))
      record(item)
    } else if (!window.matchMedia('(max-width:820px)').matches) {
      const entry =
        shelves[next].find((it) => it.id === selected[next]) ?? shelves[next][0]
      if (entry && !entry.url) {
        setSelected((prev) => ({ ...prev, [next]: entry.id }))
        record(entry)
      }
    }
  }
  function saveDraft(key: string, text: string) {
    change({ drafts: { ...data.drafts, [key]: text } }, true)
  }
  function savePrompt(prompt: Prompt) {
    if (
      !change({
        prompts: [prompt, ...data.prompts.filter((p) => p.id !== prompt.id)],
        recent: visited(data.recent, prompt.id),
      })
    )
      return
    setSelected((prev) => ({ ...prev, prompts: prompt.id }))
    setDetail(true)
    setFilter(0)
    show(null)
    notify('提示词已保存')
  }
  function saveNote(key: string, source: string) {
    const text = data.drafts[key]?.trim()
    if (!text) return
    const note = { id: Date.now(), text, source }
    const drafts = { ...data.drafts }
    delete drafts[key]
    if (
      change({
        drafts,
        notes: [note, ...data.notes],
        recent: visited(data.recent, noteEntry(note).id),
      })
    ) {
      setFilter(0)
      show(null)
      notify('笔记已保存到知识库')
    }
  }
  useEffect(() => {
    const wide = matchMedia('(max-width:820px)')
    function reset() {
      setDetail(false)
      setFocus(false)
    }
    function shortcut(e: KeyboardEvent) {
      if (e.isComposing || panel) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show('search')
      }
      if (e.key === 'Escape') {
        if (focus) setFocus(false)
        else if (wide.matches) setDetail(false)
      }
    }
    window.addEventListener('keydown', shortcut)
    wide.addEventListener('change', reset)
    return () => {
      window.removeEventListener('keydown', shortcut)
      wide.removeEventListener('change', reset)
    }
  }, [panel, focus])
  return {
    ...theme,
    data,
    change,
    failed: initial.failed,
    unsaved,
    items,
    links,
    shelves,
    current,
    go,
    record,
    recents,
    isSample,
    savedNotes,
    page,
    detail,
    setDetail,
    focus,
    setFocus,
    question,
    setQuestion,
    expanded,
    setExpanded,
    show,
    panel,
    message,
    notify,
    filter,
    setFilter,
    saveNote,
    savePrompt,
    saveDraft,
    raw,
    setRaw,
    countText,
    setCountText,
  }
}
export const Workspace = createContext<ReturnType<
  typeof useWorkspaceState
> | null>(null)
export function useWorkspace() {
  const value = useContext(Workspace)
  if (!value) throw Error('Missing workspace provider')
  return value
}
