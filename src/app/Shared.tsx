import { Button } from '@/components/ui/button'
import type { MouseEventHandler, ReactNode } from 'react'
import { paths, type IconName } from './icons'
import type { Entry } from './model'
import { useWorkspace } from './workspace'

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      width="19"
      height="19"
      className="i"
      aria-hidden="true"
      viewBox="0 0 24 24"
    >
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
  onClick: MouseEventHandler<HTMLButtonElement>
  className?: string
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={onClick}
      title={label}
      aria-label={label}
    >
      <Icon name={icon} />
    </Button>
  )
}
export function ThemeToggle() {
  const { isDark, changeTheme } = useWorkspace()
  return (
    <Square
      label={isDark ? '切换到浅色模式' : '切换到暗黑模式'}
      icon={isDark ? 'sun' : 'moon'}
      onClick={(event) =>
        changeTheme(isDark ? 'light' : 'dark', event.currentTarget)
      }
    />
  )
}
export function Brand() {
  return (
    <div className="brand">
      <span className="monogram" aria-hidden="true">
        W
      </span>
      Workstation
    </div>
  )
}
export function Open({
  item,
  className,
  children,
  hint,
}: {
  item: Entry
  className: string
  children: ReactNode
  hint?: string
}) {
  const { record, go, show } = useWorkspace()
  return item.url ? (
    <a
      className={`control ${className}`}
      aria-label={hint}
      title={hint}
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
      className={`control ${className}`}
      onClick={() => go(item.page, item)}
    >
      {children}
    </button>
  )
}
