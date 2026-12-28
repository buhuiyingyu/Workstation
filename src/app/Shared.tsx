import type { ReactNode } from 'react'
import { paths, type IconName } from './icons'
import type { Entry } from './model'
import { useWorkspace } from './workspace'

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="i" aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  )
}
export function Square({
  label,
  icon,
  onClick,
  className = '',
}: {
  label: string
  icon: IconName
  onClick: () => void
  className?: string
}) {
  return (
    <button
      className={'sq ' + className}
      onClick={onClick}
      title={label}
      aria-label={label}
    >
      <Icon name={icon} />
    </button>
  )
}
export function Brand() {
  const { show } = useWorkspace()
  return (
    <button
      className="brand"
      onClick={() => show('switcher')}
      aria-label="Workstation 页面导航"
    >
      <span className="monogram" aria-hidden="true">
        W
      </span>
      Workstation
      <Icon name="down" />
    </button>
  )
}
export function Open({
  item,
  className,
  children,
  reveal = false,
  hint,
}: {
  item: Entry
  className: string
  children: ReactNode
  reveal?: boolean
  hint?: string
}) {
  const { record, go, show } = useWorkspace()
  return item.url ? (
    <a
      className={className}
      data-hint={hint}
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        record(item)
        show(null)
      }}
    >
      {children}
    </a>
  ) : (
    <button
      className={className}
      data-hint={hint}
      onClick={() => go(item.page, item, reveal)}
    >
      {children}
    </button>
  )
}
