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
import { builtIn, clock, parseUrl, tools, type Panel } from './model'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'
import Memo from './Memo'
import { useWorkspace } from './workspace'

const titles = {
  switcher: '工作台',
  settings: '工作台设置',
  search: '搜索工作台',
  quick: '随手记',
  notes: '笔记历史',
  addProject: '添加项目',
  organize: '管理项目',
  pins: '自定义常用工具',
  recent: '最近使用',
  clearHistory: '清空最近使用？',
  help: '快捷键与存储',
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
  const { data, change, show, notify } = useWorkspace()
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const ids = new FormData(e.currentTarget).getAll('site').map(String)
        if (change({ tools: ids })) {
          show(null)
          notify('已更新常用工具')
        }
      }}
    >
      {tools.map((item) => (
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
        placeholder="搜索项目、工具、笔记或面试题"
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
            没有匹配的内容，试试其他关键词。
          </p>
        )}
      </div>
    </div>
  )
}
function ThemePicker() {
  const { theme, changeTheme } = useWorkspace()
  const choices = [
    ['light', 'sun', '浅色'],
    ['dark', 'moon', '暗黑'],
    ['system', 'monitor', '跟随系统'],
  ] as const
  return (
    <fieldset className="themePicker">
      <legend>外观</legend>
      <div>
        {choices.map(([value, icon, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="theme"
              value={value}
              checked={theme === value}
              onChange={(event) => changeTheme(value, event.currentTarget)}
            />
            <Icon name={icon} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
function PanelBody({ panel }: { panel: Panel }) {
  const {
    go,
    show,
    data,
    links,
    change,
    recents,
    isSample,
    savedNotes,
    setDetail,
    notify,
  } = useWorkspace()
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
    case 'pins':
      return <Pins />
    case 'switcher':
      return pages.map(([id, , title]) => (
        <button className="control row" key={id} onClick={() => go(id)}>
          {title}
          <Icon name="right" />
        </button>
      ))
    case 'settings':
      return (
        <>
          <ThemePicker />
          {(['organize', 'pins', 'recent', 'help'] as const).map((key) => (
            <button className="control row" key={key} onClick={() => show(key)}>
              {titles[key]}
              <Icon name="right" />
            </button>
          ))}
          <p className="mute">
            内置文稿和面试题为示例。个人内容只保存在本机浏览器。
          </p>
        </>
      )
    case 'help':
      return (
        <>
          <p>
            按 Ctrl / ⌘ + K 搜索，方向键选择，回车打开。按 Esc
            关闭弹窗或退出专注阅读。
          </p>
          <p>
            随手记按 Ctrl / ⌘ + Enter 保存到知识库。清除站点存储会移除本地内容。
          </p>
        </>
      )
    case 'organize':
      return (
        <>
          <p className="mute">
            面试笔记和知识库在站内打开。外部项目在新标签页打开。
          </p>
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
        <p>还没有笔记。保存后可在知识库继续阅读。</p>
      )
    case 'recent':
      return (
        <>
          {isSample && <p className="mute">示例内容</p>}
          {recents.length ? (
            recents.map(({ item, when }) => (
              <Open className="row" item={item} key={item.id}>
                <span>
                  {item.name}
                  <small>
                    {item.group}
                    {when > 0 && ' · ' + clock(when)}
                  </small>
                </span>
                <Icon name={item.url ? 'out' : 'right'} />
              </Open>
            ))
          ) : (
            <p>还没有访问记录。</p>
          )}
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
      : 'removeNote' in panel
        ? '删除这条笔记？'
        : '移除项目入口？'
  useLayoutEffect(() => {
    const el = panelRef.current
    if (!el) return
    el.scrollTop = 0
    const target =
      el.querySelector<HTMLElement>('#projectname,#quick,#query') ??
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
          if (
            document.activeElement === document.body &&
            trigger instanceof HTMLElement
          )
            trigger.focus()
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
