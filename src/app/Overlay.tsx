import { useLayoutEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { pages } from './content'
import { builtIn, clock, parseUrl, type Panel } from './model'
import { PromptEditor, RemovePrompt } from './PromptLibrary'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'
import Memo from './Memo'
import Recent from './Recent'
import { useWorkspace } from './workspace'

const titles = {
  search: '搜索工作台',
  quick: '随手记',
  notes: '笔记历史',
  addProject: '添加项目',
  organize: '管理项目',
  pins: '自定义常用网站',
  addPrompt: '新建提示词',
  recent: '最近使用',
  clearHistory: '清空最近使用？',
}
function AddProject() {
  const { data, links, change, show, notify } = useWorkspace()
  const [error, setError] = useState('')
  return (
    <form
      className="grid gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const name = String(form.get('name')).trim()
        const url = parseUrl(String(form.get('url')).trim())
        if (!name || !url) {
          setError('请填写名称和有效的 HTTPS 或 HTTP 地址。')
          return
        }
        const canonical = (address: string) => address.replace(/\/$/, '')
        if (
          links.some(
            (item) => item.url && canonical(item.url) === canonical(url),
          )
        ) {
          setError('这个项目地址已经存在。')
          return
        }
        if (change({ projects: [...data.projects, { name, url }] })) {
          show(null)
          notify('已添加项目')
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLElement>('#projectIndex .extra:last-child')
              ?.focus(),
          )
        }
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="projectname">项目名称</Label>
        <Input
          required
          name="name"
          id="projectname"
          maxLength={48}
          placeholder="如 作品集"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="projecturl">访问地址</Label>
        <Input
          required
          name="url"
          id="projecturl"
          type="url"
          placeholder="https://"
        />
      </div>
      {error && <p role="alert">{error}</p>}
      <Button>添加到项目空间</Button>
    </form>
  )
}
function Pins() {
  const { data, change, show, notify, shelves } = useWorkspace()
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const ids = new FormData(e.currentTarget).getAll('site').map(String)
        if (change({ tools: ids })) {
          show(null)
          notify('已更新常用网站')
        }
      }}
    >
      {shelves.resource.map((item) => (
        <Label key={item.id}>
          <Checkbox
            name="site"
            defaultChecked={data.tools.includes(item.id)}
            value={item.id}
          />
          {item.name}
        </Label>
      ))}
      <Button>保存选择</Button>
    </form>
  )
}
function Search() {
  const { items, go, show } = useWorkspace()
  const [value, setValue] = useState('')
  const query = value.trim().toLowerCase()
  const matches = (...fields: string[]) =>
    fields.join(' ').toLowerCase().includes(query)
  const results = [
    ...pages
      .filter(([, , title]) => matches(title, '页面'))
      .map(([id, , name]) => (
        <button key={id} className="control row" onClick={() => go(id)}>
          <span>
            {name}
            <small>页面</small>
          </span>
          <Icon name="right" />
        </button>
      )),
    ...(matches('新建随手记', '快捷操作')
      ? [
          <button
            key="quick"
            className="control row"
            onClick={() => show('quick')}
          >
            <span>
              新建随手记<small>快捷操作</small>
            </span>
            <Icon name="note" />
          </button>,
        ]
      : []),
    ...items
      .filter((i) =>
        matches(i.name, i.group, i.url || '', i.description, i.body || ''),
      )
      .map((item) => (
        <Open key={item.id} item={item} className="row">
          <span>
            {item.name}
            <small>{item.group}</small>
          </span>
          <Icon name={item.url ? 'out' : 'right'} />
        </Open>
      )),
  ]
  return (
    <div
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Escape') {
          e.preventDefault()
          show(null)
          return
        }
        const rows = e.currentTarget.querySelectorAll<HTMLElement>('.row')
        if (!rows.length) return
        if (e.target instanceof HTMLInputElement) {
          if (e.key === 'Enter') {
            e.preventDefault()
            rows[0].click()
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            rows[e.key === 'ArrowDown' ? 0 : rows.length - 1].focus()
          }
        } else arrowKeys(e, '#query,.row')
      }}
    >
      <Input
        type="search"
        id="query"
        aria-label="关键词"
        placeholder="搜索提示词、项目、工具或笔记"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div id="results">
        {results.length ? (
          query ? (
            results
          ) : (
            results.slice(0, 8)
          )
        ) : (
          <p className="empty" role="status">
            没有匹配的内容
          </p>
        )}
      </div>
    </div>
  )
}
function PanelBody({ panel }: { panel: Panel }) {
  const { show, data, links, change, isSample, savedNotes, setDetail, notify } =
    useWorkspace()
  function clear() {
    if (change({ recent: [], samples: false })) show(null)
  }
  switch (panel) {
    case 'search':
      return <Search />
    case 'quick':
      return <Memo />
    case 'addProject':
      return <AddProject />
    case 'addPrompt':
      return <PromptEditor />
    case 'pins':
      return <Pins />
    case 'organize':
      return (
        <>
          {links.map((item, index) => (
            <div className="between projectLine" key={item.id}>
              <Open item={item} className="projectName">
                <span>{item.name}</span>
                <Icon name="out" />
              </Open>
              {index < builtIn.length ? (
                <small>预设链接</small>
              ) : (
                <Button
                  variant="destructive"
                  onClick={() => show({ removeProject: item.id })}
                >
                  移除
                </Button>
              )}
            </div>
          ))}
          <div className="actions">
            <Button onClick={() => show('addProject')}>
              <Icon name="plus" />
              添加项目
            </Button>
          </div>
        </>
      )
    case 'notes':
      return savedNotes.length ? (
        savedNotes.map((item) => (
          <Open className="row" item={item} key={item.id}>
            <span>
              {item.name}
              <small>{clock(item.created!)}</small>
            </span>
            <Icon name="right" />
          </Open>
        ))
      ) : (
        <p>还没有笔记</p>
      )
    case 'recent':
      return (
        <>
          <Recent />
          <div className="actions">
            {isSample ? (
              <Button variant="secondary" onClick={clear}>
                隐藏示例
              </Button>
            ) : (
              data.recent.length > 0 && (
                <Button
                  variant="destructive"
                  onClick={() => show('clearHistory')}
                >
                  清空记录
                </Button>
              )
            )}
          </div>
        </>
      )
    case 'clearHistory':
      return (
        <>
          <p>仅清空此浏览器中的访问记录，项目、工具和笔记将保留。</p>
          <div className="actions">
            <Button variant="secondary" onClick={() => show('recent')}>
              取消
            </Button>
            <Button variant="destructive" onClick={clear}>
              确认清空
            </Button>
          </div>
        </>
      )
    default: {
      if ('editPrompt' in panel)
        return <PromptEditor prompt={panel.editPrompt} />
      if ('removePrompt' in panel)
        return <RemovePrompt prompt={panel.removePrompt} />
      const project = 'removeProject' in panel
      const id = project ? panel.removeProject : panel.removeNote
      function remove() {
        const patch = project
          ? { projects: data.projects.filter((p) => 'project:' + p.url !== id) }
          : { notes: data.notes.filter((n) => 'note:' + n.id !== id) }
        if (
          change({ ...patch, recent: data.recent.filter((v) => v.id !== id) })
        ) {
          if (!project) setDetail(false)
          show(project ? 'organize' : null)
          notify(project ? '已移除项目入口' : '已删除笔记')
        }
      }
      return (
        <>
          <p>
            {project
              ? '只移除本机的项目入口和对应使用记录，外部项目保持原样。'
              : '删除后无法恢复。'}
          </p>
          <div className="actions">
            <Button
              variant="secondary"
              onClick={() => show(project ? 'organize' : null)}
            >
              取消
            </Button>
            <Button variant="destructive" onClick={remove}>
              {project ? '确认移除' : '确认删除'}
            </Button>
          </div>
        </>
      )
    }
  }
}

export default function Overlay({ panel }: { panel: Panel }) {
  const { show } = useWorkspace()
  const panelRef = useRef<HTMLDivElement>(null)
  const [trigger] = useState(() => document.activeElement)
  const title =
    typeof panel === 'string'
      ? titles[panel]
      : 'editPrompt' in panel
        ? '编辑提示词'
        : 'removePrompt' in panel
          ? '删除这条提示词？'
          : 'removeNote' in panel
            ? '删除这条笔记？'
            : '移除项目入口？'
  useLayoutEffect(() => {
    const el = panelRef.current
    if (!el) return
    el.scrollTop = 0
    const target =
      el.querySelector<HTMLElement>('#projectname,#promptName,#quick,#query') ??
      el.querySelector('button') ??
      el
    target.focus()
  }, [title])
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) show(null)
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (document.activeElement !== document.body) return
          if (trigger instanceof HTMLElement) trigger.focus()
          if (
            document.activeElement === document.body &&
            (panel === 'addPrompt' ||
              (typeof panel === 'object' && 'removePrompt' in panel))
          ) {
            document
              .querySelector<HTMLElement>(
                '#prompts .title, .detail #paper, .focus #paper, .workspace:not(.detail, .focus) #left .topline button',
              )
              ?.focus()
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div id="panel" ref={panelRef} key={title} tabIndex={-1}>
          <PanelBody panel={panel} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
