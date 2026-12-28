import { useEffect, useRef, type CSSProperties } from 'react'
import { type Entry } from './model'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'
import { useWorkspace } from './workspace'
import { bindWave } from './wave'
import type { IconName } from './icons'

const siteIcons: Record<string, IconName> = {
  Figma: 'figma',
  GitHub: 'github',
  ChatGPT: 'ai',
  MDN: 'code',
  飞书: 'link',
}

function ToolButton({ item }: { item: Entry }) {
  const ref = useRef<HTMLButtonElement>(null)
  const { go } = useWorkspace()
  useEffect(() => {
    if (ref.current) return bindWave(ref.current)
  }, [])
  const content = (
    <>
      <Icon name={item.id === 'json' ? 'code' : 'letters'} />
      {item.name}
    </>
  )
  return (
    <button
      ref={ref}
      className="launchTool"
      onClick={() => go(item.page, item)}
    >
      <span aria-hidden="true" className="liquid">
        {content}
      </span>
      {content}
    </button>
  )
}

export default function FrequentTools({ sites = false }: { sites?: boolean }) {
  const { shelves, data, show } = useWorkspace()
  const pinned = shelves[sites ? 'resource' : 'toolbox'].filter((item) =>
    data.tools.includes(item.id),
  )
  if (!pinned.length)
    return (
      <button className="pin" onClick={() => show('pins')}>
        <Icon name="plus" />
        {sites ? '选择常用网站' : '选择常用工具'}
      </button>
    )
  if (sites)
    return (
      <div
        className="siteList"
        style={
          {
            '--columns': pinned.length === 4 ? 2 : Math.min(3, pinned.length),
          } as CSSProperties
        }
        onKeyDown={(e) => arrowKeys(e, '.site', true)}
      >
        {pinned.map((item) => (
          <Open key={item.id} item={item} className="site" hint={item.name}>
            {item.name === 'Notion' ? (
              <b aria-hidden="true">N</b>
            ) : (
              <Icon name={siteIcons[item.name] || 'link'} />
            )}
            <span>{item.name}</span>
          </Open>
        ))}
      </div>
    )
  return (
    <div
      className="toolList"
      onKeyDown={(e) => arrowKeys(e, '.launchTool', true)}
    >
      {pinned.map((item) => (
        <ToolButton key={item.id} item={item} />
      ))}
    </div>
  )
}
