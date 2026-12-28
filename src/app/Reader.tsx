import { Fragment, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { pages } from './content'
import { clock, quiz, type Entry } from './model'
import { Brand, Icon, Open, Square, ThemeToggle } from './Shared'
import { arrowKeys } from './keyboard'
import { useWorkspace } from './workspace'
import Memo from './Memo'
import { PromptDetail } from './PromptLibrary'

function Directory() {
  const { page, shelves, notify } = useWorkspace()
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      notify('链接已复制')
    } catch {
      notify('无法复制，请检查剪贴板权限或手动复制链接。')
    }
  }
  return (
    <div className="directory">
      {shelves[page].map((item) => (
        <div className="dirrow" key={item.id}>
          <Open item={item} className="dest">
            <Icon name="link" />
            <span>
              {item.name}
              <small>{item.description}</small>
            </span>
            <Icon name="out" />
          </Open>
          <Square
            label={'复制链接 · ' + item.name}
            icon="layers"
            onClick={() => copy(item.url!)}
          />
        </div>
      ))}
    </div>
  )
}

function Entries() {
  const { shelves, page, current, go } = useWorkspace()
  const list = shelves[page]
  function group(item: Entry) {
    if (page === 'toolbox' || page === 'prompts') return ''
    return page === 'interview' && item.group === '面试笔记'
      ? '经验复盘'
      : item.group
  }
  return (
    <div className="items" onKeyDown={(e) => arrowKeys(e, '.pick')}>
      {!list.length && <p className="empty min-[821px]:hidden">还没有提示词</p>}
      {list.map((item, i) => {
        const selected = item.id === current.id
        return (
          <Fragment key={item.id}>
            {group(item) && (!i || group(list[i - 1]) !== group(item)) && (
              <div className="subhead">{group(item)}</div>
            )}
            <div className={'entry' + (selected ? ' sel' : '')}>
              <Icon name={item.icon} />
              <button
                className="control pick"
                aria-current={selected || undefined}
                onClick={() => go(page, item)}
              >
                <span>{item.name}</span>
                <Icon name="right" />
              </button>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
function TextTools({ item }: { item: Entry }) {
  const { countText, setCountText, raw, setRaw } = useWorkspace()
  const [error, setError] = useState('')
  function format() {
    try {
      setRaw(JSON.stringify(JSON.parse(raw), null, 2))
      setError('')
    } catch {
      setError('JSON 格式有误，请检查引号、逗号和括号。')
    }
  }
  return (
    <>
      <h2>{item.name}</h2>
      {item.id === 'countText' ? (
        <>
          <Textarea
            aria-label="统计文本"
            placeholder="输入或粘贴文字"
            id="txt"
            className="mb-4 max-h-[50dvh] min-h-60"
            value={countText}
            onChange={(e) => setCountText(e.target.value)}
          />
          <p id="size" aria-live="polite">
            {[...countText].length} 字符{'\u3000'}
            {[...countText.replace(/\s/g, '')].length} 非空字符
          </p>
        </>
      ) : (
        <>
          <Textarea
            aria-label="JSON 内容"
            placeholder="粘贴 JSON"
            id="raw"
            className="mb-4 max-h-[50dvh] min-h-60"
            spellCheck={false}
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value)
              setError('')
            }}
          />
          <div className="between">
            <Button onClick={format}>格式化</Button>
            {error && <span role="alert">{error}</span>}
          </div>
        </>
      )}
    </>
  )
}
function Article({ item }: { item: Entry }) {
  const { expanded, setExpanded } = useWorkspace()
  if (item.page === 'toolbox') return <TextTools item={item} />
  if (item.prompt) return <PromptDetail prompt={item.prompt} />
  const label = item.created
    ? '随手记　·　' + clock(item.created)
    : item.example
      ? item.description
      : item.group
  return (
    <>
      <div className="meta">
        <Icon name={item.icon} />
        {label}
      </div>
      <h2>{item.source || item.name}</h2>
      {item.example ? (
        <>
          <Button
            variant="secondary"
            aria-controls="answer"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? '收起' : '展开'}回答思路
            <Icon name={expanded ? 'up' : 'down'} />
          </Button>
          <div id="answer" hidden={!expanded}>
            <h3>回答思路</h3>
            <p>{item.body}</p>
            <p>{item.example}</p>
          </div>
        </>
      ) : (
        <p>{item.body}</p>
      )}
      {!item.created && <Memo draftKey={item.id} source={item.name} />}
    </>
  )
}
export default function Reader({ listing }: { listing: boolean }) {
  const { current, page, go, show, focus, setFocus, setDetail, question } =
    useWorkspace()
  const index = pages.findIndex(([id]) => id === page)
  const [, glyph, title] = pages[index]
  const shuffle = (
    <Button
      variant="ghost"
      size="sm"
      data-do="shuffle"
      onClick={() => go('interview', quiz[(question + 1) % quiz.length])}
    >
      <Icon name="shuffle" />
      换一题
    </Button>
  )
  const manage =
    page === 'resource' ? (
      <Button variant="ghost" size="sm" onClick={() => show('pins')}>
        自定义常用网站
      </Button>
    ) : page === 'prompts' ? (
      <Button size="sm" onClick={() => show('addPrompt')}>
        <Icon name="plus" />
        新建提示词
      </Button>
    ) : page === 'projects' ? (
      <Button variant="ghost" size="sm" onClick={() => show('organize')}>
        管理项目
      </Button>
    ) : null
  return (
    <>
      <div id="suite">
        <aside>
          <div className="header">
            <Brand />
            <Button
              variant="outline"
              size="sm"
              aria-keyshortcuts="Control+k Meta+k"
              onClick={() => show('search')}
            >
              <Icon name="search" />
              搜索
            </Button>
          </div>
          <div id="left" key={page}>
            <div className="between topline">
              <h1>{title}</h1>
              <div className="tools">
                {manage}
                {page === 'interview' && shuffle}
                {page === 'library' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => show('notes')}
                  >
                    <Icon name="history" />
                    笔记历史
                  </Button>
                )}
              </div>
            </div>
            {listing ? <Directory /> : <Entries />}
          </div>
          <div className="asidefoot">
            <Button variant="ghost" size="sm" onClick={() => show('recent')}>
              <Icon name="history" />
              最近使用
            </Button>
            <Button variant="ghost" size="sm" onClick={() => show('quick')}>
              <Icon name="note" />
              随手记
            </Button>
          </div>
        </aside>
        <main aria-label="内容区">
          <div className="bar">
            <div className="inlineRow crumb">
              <Square
                className="back"
                label="返回列表"
                icon="back"
                onClick={() => setDetail(false)}
              />
              <Icon name={glyph} />
              <span>{title}</span>
            </div>
            <div className="tools">
              {(page !== 'prompts' || focus) && manage}
              {current?.example && shuffle}
              <ThemeToggle />
              {current?.created && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => show({ removeNote: current.id })}
                >
                  删除笔记
                </Button>
              )}
              {!listing && (
                <Square
                  className="enlarge"
                  label={focus ? '退出专注' : '专注阅读'}
                  icon={focus ? 'shrink' : 'focus'}
                  onClick={() => setFocus(!focus)}
                />
              )}
            </div>
          </div>
          <div id="paper" tabIndex={-1} key={current?.id}>
            <article className="read">
              {listing ? (
                <>
                  <h2>{title}</h2>
                  <Directory />
                </>
              ) : !current ? (
                <div className="grid justify-items-center gap-4">
                  <h2>还没有提示词</h2>
                </div>
              ) : (
                <Article item={current} />
              )}
            </article>
          </div>
        </main>
      </div>
      <nav aria-label="主导航">
        <div
          id="dock"
          className="dock"
          style={{ '--pos': index, '--pages': pages.length } as CSSProperties}
        >
          {pages.map(([id, icon, label]) => (
            <button
              className="control"
              key={id}
              aria-current={id === page ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
