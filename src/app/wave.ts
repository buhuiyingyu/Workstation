function wavePath(
  side: string,
  width: number,
  height: number,
  level: number,
  rear: boolean,
) {
  const vertical = side === 'top' || side === 'bottom'
  const span = vertical ? width : height
  const depth = vertical ? height : width
  const phase = level * Math.PI
  const amplitude = Math.sin(phase) * Math.min(depth * 0.12, 10)
  const point = (u: number, v: number) => {
    const x = vertical ? u : side === 'left' ? v : width - v
    const y = vertical ? (side === 'top' ? v : height - v) : u
    return x.toFixed(2) + ' ' + y.toFixed(2)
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
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export function bindWave(key: HTMLButtonElement) {
  const fill = key.querySelector<HTMLElement>('.liquid')!
  let level = 0,
    side = 'bottom',
    frame = 0
  function paint(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    cancelAnimationFrame(frame)
    const entering = event.type === 'pointerenter'
    const target = entering ? 1 : 0
    key.toggleAttribute('data-filled', entering)
    function settle() {
      level = target
      key.style.removeProperty('--crest')
      fill.style.removeProperty('clip-path')
    }
    if (
      reduced.matches ||
      level === target ||
      !CSS.supports('clip-path', 'path("M0 0H1V1Z")')
    ) {
      settle()
      return
    }
    const box = key.getBoundingClientRect()
    const height = key.clientHeight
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
    const duration = (entering ? 500 : 440) * Math.abs(target - from)
    function tick(now: number) {
      const width = key.clientWidth
      const t = Math.max(0, (now - start) / duration)
      if (t >= 1 || reduced.matches) {
        settle()
        return
      }
      level = from + (target - from) * t * t * (3 - 2 * t)
      key.style.setProperty(
        '--crest',
        wavePath(side, width, height, level, true),
      )
      fill.style.clipPath = wavePath(side, width, height, level, false)
      frame = requestAnimationFrame(tick)
    }
    tick(start)
  }
  key.addEventListener('pointerenter', paint)
  key.addEventListener('pointerleave', paint)
  return () => {
    cancelAnimationFrame(frame)
    key.removeEventListener('pointerenter', paint)
    key.removeEventListener('pointerleave', paint)
  }
}
