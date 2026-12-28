import { Button } from '@/components/ui/button'
import { useEffect, useState, type CSSProperties } from 'react'
import { clock, relativeTime, type Entry } from './model'
import { useWorkspace } from './workspace'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'

const filters = ['全部', '文稿', '项目', '工具']
const prompts = [
  '打开过的项目、工具和笔记会按使用时间排列。',
  '打开面试题或笔记后，可以从这里继续阅读。',
  '从项目空间打开外链后，可以从这里再次访问。',
  '使用过的工具会出现在这里。',
]
const emptyIcons = ['history', 'file', 'link', 'tool'] as const
function Token({ item }: { item: Entry }) {
  const type =
    item.category === '工具'
      ? 'tool'
      : item.category === '项目'
        ? 'link'
        : item.icon === 'interview'
          ? 'chat'
          : item.icon === 'book'
            ? 'volume'
            : 'paper'
  return (
    <span className={'token tn-' + type} aria-hidden="true">
      {type === 'tool' || type === 'link' ? (
        <i>
          <Icon name={type === 'tool' ? 'tool' : 'out'} />
        </i>
      ) : (
        <>
          <b />
          <i>
            <em />
            {type === 'chat' && (
              <>
                <em />
                <em />
              </>
            )}
          </i>
        </>
      )}
    </span>
  )
}
function highlight(rack: HTMLElement, target: EventTarget | null) {
  const row =
    target instanceof Element ? target.closest<HTMLElement>('.record') : null
  if (!row || !rack.contains(row)) {
    rack.classList.remove('tracking')
    return
  }
  rack.style.setProperty('--cursorY', row.offsetTop + 'px')
  rack.style.setProperty('--cursorH', row.offsetHeight + 'px')
  rack.classList.add('tracking')
}
export default function Recent() {
  const { recents, filter, setFilter, isSample, show } = useWorkspace()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(interval)
  }, [])
  const entries = recents
    .filter(({ item }) => !filter || item.category === filters[filter])
    .slice(0, 5)
  return (
    <section>
      <div className="secHead">
        <div className="recentHeading">
          <h2>最近使用</h2>
          {isSample && (
            <small id="sampleTag" className={filter > 1 ? 'inactive' : ''}>
              示例内容
            </small>
          )}
        </div>
        <div
          id="filter"
          role="group"
          aria-label="按类型筛选"
          style={{ '--num': filter } as CSSProperties}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            const i = (filter + (e.key === 'ArrowRight' ? 1 : 3)) % 4
            setFilter(i)
            e.currentTarget.querySelectorAll('button')[i].focus()
          }}
        >
          {filters.map((f, i) => (
            <button
              className="control"
              key={f}
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
            >
              {f}
            </button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          data-do="recent"
          onClick={() => show('recent')}
        >
          查看全部
          <Icon name="right" />
        </Button>
      </div>
      <div
        id="trail"
        key={filter + '-' + entries[0]?.item.id}
        className={isSample ? 'sample enter' : 'enter'}
        onPointerOver={(e) => {
          if (e.pointerType !== 'touch') highlight(e.currentTarget, e.target)
        }}
        onPointerLeave={(e) =>
          highlight(
            e.currentTarget,
            e.currentTarget.querySelector(':focus-visible'),
          )
        }
        onFocus={(e) => highlight(e.currentTarget, e.target)}
        onBlur={(e) => highlight(e.currentTarget, e.relatedTarget)}
        onKeyDown={(e) => arrowKeys(e, '.record')}
      >
        {entries.map(({ item, when }) => (
          <Open key={item.id} item={item} className="record">
            <Token item={item} />
            <span className="rCopy">
              <span className="rName" title={item.name}>
                {item.name}
              </span>
              <span className="rIntro">{item.description}</span>
            </span>
            <span className="rMeta">
              {item.page === 'interview'
                ? '面试笔记'
                : item.page === 'library'
                  ? '知识库'
                  : item.group}
              {when > 0 && (
                <time title={clock(when)}>{relativeTime(when, now)}</time>
              )}
            </span>
            <span className="rGo" aria-hidden="true">
              <Icon name={item.url ? 'out' : 'arrow'} />
            </span>
          </Open>
        ))}
        {!entries.length && (
          <p className="empty">
            <span className="noRecent">
              <Icon name={emptyIcons[filter]} />
            </span>
            {prompts[filter]}
          </p>
        )}
      </div>
    </section>
  )
}
