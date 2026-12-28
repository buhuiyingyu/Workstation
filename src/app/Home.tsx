import { LayoutDashboard, PanelBottomClose } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { articles, clock, quiz } from './model'
import { Icon, Open } from './Shared'
import { useWorkspace } from './workspace'
import FrequentSites from './FrequentSites'
import MotionPreview from './MotionPreview'
import { arrowKeys } from './keyboard'
import { mountMeadow } from './meadow'
import { useCardBoard } from './useCardBoard'
import { bindWave } from './readingWave'

function Meadow() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) return mountMeadow(canvas.current)
  }, [])
  return <canvas ref={canvas} id="landscape" aria-hidden="true" />
}

function Header({
  collapsed,
  toggle,
}: {
  collapsed: boolean
  toggle: () => void
}) {
  const { show, changeTheme, isDark } = useWorkspace()
  const themeLabel = isDark ? '切换到浅色模式' : '切换到暗黑模式'
  const boardLabel = collapsed ? '展开卡片' : '收起卡片'
  return (
    <header>
      <div className="wordmark">
        <b aria-hidden="true">W</b>Workstation
      </div>
      <button
        id="finder"
        aria-label="搜索项目、工具和内容"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => show('search')}
      >
        <Icon name="search" />
        <span>搜索</span>
      </button>
      <button aria-label="新建随手记" onClick={() => show('quick')}>
        <Icon name="note" />
        <span>随手记</span>
      </button>
      <button
        aria-label={themeLabel}
        title={themeLabel}
        onClick={(e) => changeTheme(isDark ? 'light' : 'dark', e.currentTarget)}
      >
        <Icon name={isDark ? 'sun' : 'moon'} />
      </button>
      <button
        aria-label={boardLabel}
        title={boardLabel}
        aria-controls="board"
        aria-expanded={!collapsed}
        onClick={toggle}
      >
        {collapsed ? <LayoutDashboard /> : <PanelBottomClose />}
      </button>
    </header>
  )
}

const entries = {
  practice: ['interview', '面试笔记', 'interview'],
  library: ['book', '知识库', 'library'],
  sites: ['globe', '常用网站', 'resource'],
  prompts: ['ai', '提示词库', 'prompts'],
  lab: ['swatch'],
} as const

type CardId = keyof typeof entries
const cardIds = Object.keys(entries) as CardId[]

function CardLabel({ id }: { id: CardId }) {
  const { links } = useWorkspace()
  const [icon, label] = entries[id]
  return (
    <>
      <Icon name={icon} />
      {label ?? links[0].name}
    </>
  )
}

function CardLink({ id, compact = false }: { id: CardId; compact?: boolean }) {
  const { go, links, question } = useWorkspace()
  const page = entries[id][2]
  const className = compact ? 'shortcut' : 'title'
  const content = (
    <>
      <CardLabel id={id} />
      {!compact && <Icon name={page ? 'arrow' : 'out'} />}
    </>
  )
  return page ? (
    <button
      className={className}
      onClick={() =>
        go(page, page === 'interview' ? quiz[question] : undefined)
      }
    >
      {content}
    </button>
  ) : (
    <Open className={className} item={links[0]}>
      {content}
    </Open>
  )
}

function ReadingAction({
  id,
  label,
  onClick,
}: {
  id?: string
  label: string
  onClick: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (ref.current) return bindWave(ref.current)
  }, [])
  const content = (
    <>
      {label}
      <Icon name="arrow" />
    </>
  )
  return (
    <button ref={ref} id={id} className="action" onClick={onClick}>
      <span aria-hidden="true" className="liquid">
        {content}
      </span>
      {content}
    </button>
  )
}

function Practice() {
  const { question, setQuestion, go } = useWorkspace()
  const q = quiz[question]
  const [tag, topic] = q.description.split(' · ')
  return (
    <div className="inside">
      <CardLink id="practice" />
      <div className="details">
        <div className="caption">
          {tag}
          <i />
          {topic}
        </div>
        <p id="prompt" aria-live="polite">
          {q.name}
        </p>
      </div>
      <div className="steps">
        <ReadingAction
          id="viewAnswer"
          label="查看思路"
          onClick={() => go('interview', q, true)}
        />
        <span className="extra" id="number">
          {question + 1} / {quiz.length}
        </span>
        <button
          id="another"
          onClick={() => setQuestion((question + 1) % quiz.length)}
        >
          <Icon name="shuffle" />
          换一题
        </button>
      </div>
    </div>
  )
}

function LibraryCard() {
  const { savedNotes, show, go } = useWorkspace()
  const note = savedNotes[0]
  const item = note || articles[1]
  const excerpt = note
    ? note.body?.split('\n').slice(1).join(' ').trim() || clock(note.created!)
    : item.body
  return (
    <div className="inside">
      <CardLink id="library" />
      <div className="details">
        <div className="caption">
          <Icon name={note ? 'note' : 'file'} />
          {note ? '最新随手记' : '推荐阅读'}
        </div>
        <p id="noteName">{item.name}</p>
        <p className="extra" id="excerpt">
          {excerpt?.replace(/\s+/g, ' ').slice(0, 90)}
        </p>
      </div>
      <div className="steps extra">
        <ReadingAction label="继续阅读" onClick={() => go(item.page, item)} />
        <button onClick={() => show('quick')}>
          <Icon name="note" />
          随手记
        </button>
      </div>
    </div>
  )
}

function PromptCard() {
  const { shelves, show } = useWorkspace()
  const entries = shelves.prompts.slice(0, 3)
  return (
    <div className="inside">
      <CardLink id="prompts" />
      {entries.length ? (
        <div
          className="promptStrip"
          onKeyDown={(e) => arrowKeys(e, '.promptTile', true)}
        >
          {entries.map((item) => (
            <Open item={item} key={item.id} className="promptTile">
              <MotionPreview prompt={item.prompt!} />
              <span title={item.name}>{item.name}</span>
            </Open>
          ))}
        </div>
      ) : (
        <button className="pin" onClick={() => show('addPrompt')}>
          <Icon name="plus" />
          新建提示词
        </button>
      )}
    </div>
  )
}

export default function Home() {
  const { failed, panel } = useWorkspace()
  const [collapsed, setCollapsed] = useState(false)
  const { board, card } = useCardBoard(Boolean(panel) || collapsed)
  const dock = useRef<HTMLElement>(null)

  useEffect(() => {
    if (collapsed && dock.current) return bindWave(dock.current)
  }, [collapsed])

  useLayoutEffect(() => {
    const bar = dock.current
    const grid = board.ref.current
    if (!collapsed || !bar || !grid) return

    const alignCards = () => {
      // Layout offsets stay stable even when reversing a transition mid-flight.
      const positions = cardIds.map((id, i) => {
        const node = grid.querySelector<HTMLElement>(`#${id}`)!
        const item = bar.children[i] as HTMLElement
        const x =
          bar.offsetLeft +
          item.offsetLeft -
          node.offsetLeft +
          (item.offsetWidth - node.offsetWidth) / 2
        const y =
          bar.offsetTop +
          item.offsetTop -
          node.offsetTop +
          (item.offsetHeight - node.offsetHeight) / 2
        return { node, x, y }
      })
      positions.forEach(({ node, x, y }) => {
        node.style.setProperty('--dock-offset', `${x}px, ${y}px`)
      })
    }
    alignCards()
    window.addEventListener('resize', alignCards)
    return () => window.removeEventListener('resize', alignCards)
  }, [collapsed, board.ref])
  return (
    <div id="launch">
      <Meadow />
      <div className="shell">
        <Header collapsed={collapsed} toggle={() => setCollapsed(!collapsed)} />
        {failed && (
          <div className="warn" role="alert">
            读取本机数据失败。请检查存储权限并复制未保存的内容。
            <button onClick={() => location.reload()}>重新加载</button>
          </div>
        )}
        <div
          role="main"
          id="board"
          aria-label="工作台入口"
          inert={collapsed}
          {...board}
        >
          <div className="stack" id="reading">
            <section {...card('practice')}>
              <Practice />
            </section>
            <section {...card('library')}>
              <LibraryCard />
            </section>
          </div>
          <div className="stack" id="shortcuts">
            <section {...card('sites')}>
              <div className="inside">
                <CardLink id="sites" />
                <FrequentSites />
              </div>
            </section>
            <section {...card('prompts')}>
              <PromptCard />
            </section>
            <section {...card('lab')}>
              <div className="inside">
                <CardLink id="lab" />
              </div>
            </section>
          </div>
        </div>
        <nav
          ref={dock}
          className="homeDock"
          aria-label="工作台快捷入口"
          inert={!collapsed}
        >
          {cardIds.map((id) => (
            <CardLink key={id} id={id} compact />
          ))}
          <div className="dockWave" aria-hidden="true">
            <div className="liquid">
              {cardIds.map((id) => (
                <span key={id} className="shortcut">
                  <CardLabel id={id} />
                </span>
              ))}
            </div>
          </div>
        </nav>
      </div>
    </div>
  )
}
