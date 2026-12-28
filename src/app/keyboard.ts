import type { KeyboardEvent } from 'react'

export function arrowKeys(
  e: KeyboardEvent<HTMLElement>,
  selector: string,
  grid = false,
) {
  const columns = grid
    ? getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length
    : 1
  const delta: Record<string, number> = {
    ArrowDown: columns,
    ArrowUp: -columns,
    ...(grid ? { ArrowLeft: -1, ArrowRight: 1 } : {}),
  }
  if (!delta[e.key]) return
  const entries = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>(selector),
  )
  const index = entries.indexOf(e.target as HTMLElement)
  if (index < 0) return
  e.preventDefault()
  const next = index + delta[e.key]
  entries[
    grid
      ? Math.max(0, Math.min(next, entries.length - 1))
      : (next + entries.length) % entries.length
  ].focus()
}
