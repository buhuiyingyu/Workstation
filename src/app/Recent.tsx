import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { clock, relativeTime } from './model'
import { useWorkspace } from './workspace'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'

const filters = ['全部', '文稿', '项目', '工具']
export default function Recent() {
  const { recents, filter, setFilter, isSample } = useWorkspace()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(interval)
  }, [])
  const entries = recents.filter(
    ({ item }) => !filter || item.category === filters[filter],
  )
  return (
    <>
      {isSample && <p className="mute">示例内容</p>}
      <div
        role="group"
        aria-label="按类型筛选"
        className="mb-2 flex gap-1"
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const index =
            (filter + (event.key === 'ArrowRight' ? 1 : -1) + filters.length) %
            filters.length
          setFilter(index)
          event.currentTarget.querySelectorAll('button')[index].focus()
        }}
      >
        {filters.map((name, i) => (
          <Button
            key={name}
            size="sm"
            variant={filter === i ? 'secondary' : 'ghost'}
            aria-pressed={filter === i}
            onClick={() => setFilter(i)}
          >
            {name}
          </Button>
        ))}
      </div>
      <div onKeyDown={(event) => arrowKeys(event, '.row')}>
        {entries.map(({ item, when }) => (
          <Open key={item.id} item={item} className="row">
            <span>
              {item.name}
              <small>
                {item.group}
                {when > 0 && (
                  <time title={clock(when)}> · {relativeTime(when, now)}</time>
                )}
              </small>
            </span>
            <Icon name={item.url ? 'out' : 'right'} />
          </Open>
        ))}
        {!entries.length && (
          <p>{filter ? '暂无此类记录。' : '还没有访问记录。'}</p>
        )}
      </div>
    </>
  )
}
