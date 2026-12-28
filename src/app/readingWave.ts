function wavePath(
  side: string,
  width: number,
  height: number,
  level: number,
  rear: boolean,
  offset = 0,
) {
  const vertical = side === 'top' || side === 'bottom'
  const span = vertical ? width : height
  const depth = vertical ? height : width
  const phase = level * Math.PI
  const amplitude = Math.sin(phase) * Math.min(depth * 0.12, 10)
  const point = (u: number, v: number) => {
    const x = vertical ? u : side === 'left' ? v : width - v
    const y = vertical ? (side === 'top' ? v : height - v) : u
    return (x + offset).toFixed(2) + ' ' + y.toFixed(2)
  }
  const surface = (t: number) => {
    const a = t * Math.PI * 2
    const ripple = rear
      ? 0.7 + Math.sin(a + phase * 2)
      : Math.sin(a * 1.35 - phase * 2) + 0.35 * Math.cos(a * 2.5 + phase)
    return level * depth + ripple * amplitude
  }
  let path = 'M' + point(0, -1)
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    path += 'L' + point(t * span, surface(t))
  }
  path += 'L' + point(span, -1) + 'Z'
  // A few small drops lift from the leading edge, then merge into it.
  if (!rear && level < 0.58) {
    const lift = Math.sin(phase / 0.58)
    for (const [t, size] of [
      [0.32, 1.6],
      [0.46, 2.4],
      [0.63, 1.2],
    ]) {
      const r = size * lift
      const start = point(t * span, surface(t) + lift * (4 + size * 2))
      const arc = 'a' + r + ' ' + r + ' 0 1 0 '
      path += 'M' + start + arc + 2 * r + ' 0' + arc + -2 * r + ' 0Z'
    }
  }
  return 'path("' + path + '")'
}
// The leading edge stretches ahead of the trailing edge. Both settle into
// semicircles, with no clipping at the boundary between two shortcuts.
function movingPill(left: number, right: number, height: number, bend: number) {
  const r = height / 2
  const k = r * 0.5523
  const a = left + r
  const b = right - r
  return `path("M${a} 0 H${b}
    C${b + k + bend} 0 ${right - bend} ${r - k} ${right} ${r}
    S${b + k + bend} ${height} ${b} ${height} H${a}
    C${a - k + bend} ${height} ${left - bend} ${r + k} ${left} ${r}
    S${a - k + bend} 0 ${a} 0 Z")`.replaceAll('\n', ' ')
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function bindWave(key: HTMLElement) {
  const dock = key.querySelector<HTMLElement>('.dockWave')
  const surface = dock ?? key
  const fill = surface.querySelector<HTMLElement>('.liquid')!
  const items = dock
    ? Array.from(key.querySelectorAll<HTMLElement>(':scope > .shortcut'))
    : [key]
  let position = 0
  let stretch = 0
  let bend = 0
  let level = 0,
    side = 'bottom',
    frame = 0
  function paint(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const entering = event.type === 'pointerenter'
    const next = event.relatedTarget
    if (
      !entering &&
      next instanceof Node &&
      items.some((item) => item.contains(next))
    )
      return
    cancelAnimationFrame(frame)
    const item = event.currentTarget as HTMLElement
    const index = items.indexOf(item)
    const target = entering ? 1 : 0
    surface.toggleAttribute('data-filled', entering)
    if (level === 0) position = index
    const distance = index - position
    const moving = dock && distance !== 0
    function settle() {
      level = target
      position = index
      stretch = bend = 0
      if (dock) {
        const step = 100 / items.length
        dock.style.clipPath = entering
          ? `inset(0 ${100 - (index + 1) * step}% 0 ${index * step}% round 999px)`
          : ''
      }
      surface.style.removeProperty('--crest')
      fill.style.removeProperty('clip-path')
    }
    if (
      reduced.matches ||
      (level === target && !moving) ||
      !CSS.supports('clip-path', 'path("M0 0H1V1Z")')
    ) {
      settle()
      return
    }
    const box = item.getBoundingClientRect()
    const height = item.clientHeight
    // Reverse in place on quick crossings, avoiding a jump to another edge.
    if (level === 0 || level === 1) {
      const edges: Record<string, number> = {
        top: event.clientY - box.top,
        bottom: box.bottom - event.clientY,
        left: event.clientX - box.left,
        right: box.right - event.clientX,
      }
      side = Object.keys(edges).sort((a, b) => edges[a] - edges[b])[0]
    }
    const start = performance.now()
    const from = level
    const startPosition = position
    const startStretch = stretch
    const startBend = bend
    const duration = moving
      ? 390
      : (entering ? 500 : 440) * Math.abs(target - from)
    function tick(now: number) {
      const t = Math.max(0, (now - start) / duration)
      if (t >= 1 || reduced.matches) {
        settle()
        return
      }
      const progress = t * t * (3 - 2 * t)
      level = from + (target - from) * progress
      const width = surface.clientWidth / items.length
      if (dock) {
        const swell =
          Math.sin(progress * Math.PI) * Math.min(1, Math.abs(distance))
        position = startPosition + distance * progress
        stretch = startStretch * (1 - progress) + swell * 0.17
        bend = startBend * (1 - progress) + Math.sign(distance) * swell * 10
        dock.style.clipPath = movingPill(
          (position - stretch) * width,
          (position + 1 + stretch) * width,
          height,
          bend,
        )
      }
      if (level < 1 || !entering) {
        const offset = position * width
        surface.style.setProperty(
          '--crest',
          wavePath(side, width, height, level, true, offset),
        )
        fill.style.clipPath = wavePath(
          side,
          width,
          height,
          level,
          false,
          offset,
        )
      }
      frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  for (const item of items) {
    item.addEventListener('pointerenter', paint)
    item.addEventListener('pointerleave', paint)
  }
  return () => {
    cancelAnimationFrame(frame)
    for (const item of items) {
      item.removeEventListener('pointerenter', paint)
      item.removeEventListener('pointerleave', paint)
    }
    surface.removeAttribute('data-filled')
    surface.style.removeProperty('--crest')
    fill.style.removeProperty('clip-path')
    dock?.style.removeProperty('clip-path')
  }
}
