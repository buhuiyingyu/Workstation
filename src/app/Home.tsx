import { Button } from '@/components/ui/button'
import { articles, clock, quiz, type Entry } from './model'
import { Brand, Icon, Open, Square, ThemeToggle } from './Shared'
import { useWorkspace } from './workspace'
import Recent from './Recent'
import FrequentTools from './FrequentTools'

function Practice() {
  const { question, setQuestion } = useWorkspace()
  const q = quiz[question]
  const [tag, topic] = q.description.split(' · ')
  return (
    <div className="practice">
      <Open className="space lead" item={q} reveal>
        <span className="coverTitle">面试笔记</span>
        <span className="dialogues" aria-hidden="true">
          <span className="replyBall" />
          <span className="askBall">
            <i />
            <i />
            <i />
          </span>
        </span>
        <span id="questionTopic">
          <span>{tag} · </span>
          {topic}
        </span>
        <span className="question enter" key={q.id} aria-live="polite">
          {q.name}
        </span>
        <span className="readLink">
          查看思路
          <Icon name="arrow" />
        </span>
      </Open>
      <button
        className="control"
        id="another"
        onClick={() => setQuestion((question + 1) % quiz.length)}
      >
        <Icon name="shuffle" />
        换一题
      </button>
    </div>
  )
}
function LibraryCard() {
  const { savedNotes } = useWorkspace()
  const note = savedNotes[0]
  const item = note || articles[1]
  const excerpt = note
    ? note.body?.split('\n').slice(1).join(' ').trim() || clock(note.created!)
    : item.body
  return (
    <Open className="space libraryCard" item={item}>
      <span className="coverTitle">知识库</span>
      <span className="coverGo">
        <Icon name="arrow" />
      </span>
      <span className="coverDesc">随手记与文档</span>
      <span className="notices">
        <span className="leaf leafBlue" />
        <span className="leaf leafIce" />
        <span className="leaf leafFront">
          <span className="ribbon" aria-hidden="true" />
          <span className="leafHeading">
            <Icon name={note ? 'note' : 'file'} />
            {note ? '随手记' : '文档'}
          </span>
          <span className="leafTitle">{item.name}</span>
          <span className="leafText">
            {excerpt?.replace(/\s+/g, ' ').slice(0, 90)}
          </span>
        </span>
      </span>
    </Open>
  )
}
function LinkCard({ item, index }: { item: Entry; index: number }) {
  const style = ['lab', 'work'][index] || 'extra'
  return (
    <Open className={'space webCard ' + style} item={item}>
      <span className="coverTitle">
        {item.name}
        <Icon name="out" />
      </span>
      <span className="coverDesc">{item.description}</span>
      {index === 0 ? (
        <span className="samples" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
        </span>
      ) : index === 1 ? (
        <span className="keymodel" aria-hidden="true">
          <span className="socket">
            <span className="keystem">
              <span className="keytop">&lt;/&gt;</span>
            </span>
          </span>
        </span>
      ) : (
        <span className="initial" aria-hidden="true">
          {Array.from(item.name)[0]?.toUpperCase()}
        </span>
      )}
    </Open>
  )
}
export default function Home() {
  const { links, show, failed } = useWorkspace()
  const cards = links.map((item, index) => (
    <LinkCard item={item} index={index} key={item.id} />
  ))
  return (
    <div id="launch">
      <div id="blue">
        <header>
          <Brand />
          <button
            className="control"
            id="finder"
            aria-label="搜索项目、工具和内容"
            onClick={() => show('search')}
          >
            <Icon name="search" />
            搜索项目、工具和内容<kbd>Ctrl K</kbd>
          </button>
          <div className="tools">
            <Button
              variant="ghost"
              size="sm"
              aria-label="新建随手记"
              onClick={() => show('quick')}
            >
              <Icon name="note" />
              <span className="max-[760px]:hidden">随手记</span>
            </Button>
            <ThemeToggle />
            <Square
              label="设置"
              icon="setting"
              onClick={() => show('settings')}
            />
          </div>
        </header>
        <div className="opening inner">
          <section id="shelf">
            {failed && (
              <div className="warn" role="alert">
                读取本机数据失败。请检查存储权限并复制未保存的内容。
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => location.reload()}
                >
                  重新加载
                </Button>
              </div>
            )}
            <div className="secHead">
              <h1>项目空间</h1>
              <div className="inlineRow">
                <Button
                  variant="outline"
                  size="sm"
                  data-do="addProject"
                  onClick={() => show('addProject')}
                >
                  <Icon name="plus" />
                  添加项目
                </Button>
                <Square
                  label="管理项目"
                  icon="dots"
                  onClick={() => show('organize')}
                />
              </div>
            </div>
            <div id="projectIndex">
              <Practice />
              <LibraryCard />
              {cards.slice(0, 2)}
              {cards.length > 2 && (
                <div className="otherProjects">{cards.slice(2)}</div>
              )}
            </div>
          </section>
        </div>
      </div>
      <div id="ground">
        <div className="inner">
          <Recent />
          <FrequentTools />
        </div>
      </div>
    </div>
  )
}
