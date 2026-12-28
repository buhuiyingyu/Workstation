import { useEffect, useRef } from 'react'
import { articles, clock, quiz } from './model'
import { Icon, Open } from './Shared'
import { useWorkspace } from './workspace'
import FrequentTools from './FrequentTools'
import { mountMeadow } from './meadow'
import { useCardBoard } from './useCardBoard'

function Meadow() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) return mountMeadow(canvas.current)
  }, [])
  return <canvas ref={canvas} id="landscape" aria-hidden="true" />
}

function Header() {
  const { show, changeTheme, isDark } = useWorkspace()
  const themeLabel = isDark ? '切换到浅色模式' : '切换到暗黑模式'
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
    </header>
  )
}

function Practice() {
  const { question, setQuestion, go } = useWorkspace()
  const q = quiz[question]
  const [tag, topic] = q.description.split(' · ')
  return (
    <div className="inside">
      <button className="title" onClick={() => go('interview', q)}>
        <Icon name="interview" />
        面试笔记
        <Icon name="arrow" />
      </button>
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
        <button id="viewAnswer" onClick={() => go('interview', q, true)}>
          查看思路
          <Icon name="arrow" />
        </button>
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
      <button className="title" onClick={() => go('library')}>
        <Icon name="book" />
        知识库
        <Icon name="arrow" />
      </button>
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
        <Open item={item} className="action">
          继续阅读
          <Icon name="arrow" />
        </Open>
        <button onClick={() => show('quick')}>
          <Icon name="note" />
          随手记
        </button>
      </div>
    </div>
  )
}

export default function Home() {
  const { links, failed, go, panel } = useWorkspace()
  const { board, card } = useCardBoard(Boolean(panel))
  const lab = links[0]
  return (
    <div id="launch">
      <Meadow />
      <div className="shell">
        <Header />
        {failed && (
          <div className="warn" role="alert">
            读取本机数据失败。请检查存储权限并复制未保存的内容。
            <button onClick={() => location.reload()}>重新加载</button>
          </div>
        )}
        <div role="main" id="board" aria-label="工作台入口" {...board}>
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
                <button className="title" onClick={() => go('resource')}>
                  <Icon name="globe" />
                  常用网站
                  <Icon name="arrow" />
                </button>
                <FrequentTools sites />
              </div>
            </section>
            <section {...card('tools')}>
              <div className="inside">
                <button className="title" onClick={() => go('toolbox')}>
                  <Icon name="tool" />
                  常用工具
                  <Icon name="arrow" />
                </button>
                <FrequentTools />
              </div>
            </section>
            <section {...card('lab')}>
              <div className="inside">
                <Open className="title" item={lab}>
                  <Icon name="swatch" />
                  {lab.name}
                  <Icon name="out" />
                </Open>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
