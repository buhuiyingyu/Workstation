import type { CSSProperties } from 'react'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'
import { useWorkspace } from './workspace'
import type { IconName } from './icons'

const siteIcons: Record<string, IconName> = {
  Figma: 'figma',
  GitHub: 'github',
  ChatGPT: 'ai',
  MDN: 'code',
  飞书: 'link',
}

export default function FrequentSites() {
  const { shelves, data, show } = useWorkspace()
  const pinned = shelves.resource.filter((item) => data.tools.includes(item.id))
  if (!pinned.length)
    return (
      <button className="pin" onClick={() => show('pins')}>
        <Icon name="plus" />
        选择常用网站
      </button>
    )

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
}
