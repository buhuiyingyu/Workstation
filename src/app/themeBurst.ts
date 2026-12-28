const tau = Math.PI * 2
const radius = 144

function travelAt(t: number) {
  return 1 - (1 - t) ** 4
}

// The particle layer is local to the toggle, including on high-DPI displays.
export function themeBurst(x: number, y: number, night: boolean) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = canvas.height = 2 * radius * scale
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'theme-burst'
  Object.assign(canvas.style, {
    position: 'fixed',
    pointerEvents: 'none',
    zIndex: '50',
    left: x - radius + 'px',
    top: y - radius + 'px',
    width: 2 * radius + 'px',
    height: 2 * radius + 'px',
  })
  ctx.scale(scale, scale)
  ctx.translate(radius, radius)
  document.body.append(canvas)

  const star = new Path2D(
    'M0 -1 L.27 -.37 .95 -.31 .44 .14 .59 .81 0 .46 -.59 .81 -.44 .14 -.95 -.31 -.27 -.37 Z',
  )
  const glint = new Path2D(
    'M0 -1 Q.1 -.1 .78 0 Q.1 .1 0 1 Q-.1 .1 -.78 0 Q-.1 -.1 0 -1',
  )
  const colors = night
    ? ['#fff4bd', '#bcddff', '#ffffff', '#d7caff']
    : ['#ffe179', '#ffab38', '#fff5b0', '#ff8333']
  const compact = innerWidth < 600
  const count = night ? (compact ? 12 : 16) : compact ? 18 : 24
  const reach = compact ? 78 : 100
  const particles = Array.from({ length: count * 2 }, (_, i) => {
    const angle = ((i + Math.random() * 0.45) * tau) / count
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    // Compress each axis independently near the top-right corner.
    const edgeX = dx > 0 ? innerWidth - x : x
    const edgeY = dy > 0 ? innerHeight - y : y
    const dust = i >= count
    const distance = (i % 2 ? 0.55 : 0.8) + Math.random() * 0.2
    return {
      dx: dx * Math.min(reach, edgeX - 7) * distance,
      dy: dy * Math.min(reach, edgeY - 7) * distance,
      fall: (night ? 14 : 30) * (dy < 0 ? 0.35 : 1),
      dust,
      angle,
      shape: i % 2 ? glint : star,
      color: colors[i % colors.length],
      size: dust
        ? 0.7 + Math.random()
        : (compact ? 3.5 : 4.5) + 3 * Math.random(),
      delay: Math.random() * (dust ? 100 : 35),
      life: (night ? 730 : 600) + Math.random() * 190 - (dust ? 150 : 0),
      spin: (Math.random() - 0.5) * 3,
    }
  })

  let frame = 0
  function stop() {
    cancelAnimationFrame(frame)
    canvas.remove()
  }
  let start: number | undefined
  const draw = (now: number) => {
    start ??= now
    ctx.clearRect(-radius, -radius, 2 * radius, 2 * radius)
    let alive = false
    for (const p of particles) {
      const t = (now - start - p.delay) / p.life
      if (t >= 1) continue
      alive = true
      if (t < 0) continue
      const travel = travelAt(t)
      const px = p.dx * travel,
        py = p.dy * travel + p.fall * t * t
      ctx.save()
      ctx.translate(px, py)
      ctx.globalAlpha = Math.min(1, t * 12, (1 - t) * 2.1)
      ctx.fillStyle = p.color
      ctx.shadowColor = night ? '#97bcff' : '#ff5b09'
      ctx.shadowBlur = scale * (p.dust ? 3 : 6)
      if (p.dust) {
        ctx.beginPath()
        ctx.arc(0, 0, p.size, 0, tau)
        ctx.fill()
      } else if (night) {
        const size =
          p.size * (0.86 + 0.14 * Math.cos(12 * t + p.angle)) * (1 - t ** 3)
        ctx.rotate(p.spin * t)
        ctx.scale(size, size)
        ctx.fill(p.shape)
      } else {
        // Trace the previous position so each ember curves as it falls.
        const before = Math.max(0, t - 0.12)
        const trail = travel - travelAt(before)
        const tailX = -p.dx * trail
        const tailY = -p.dy * trail - p.fall * (t * t - before * before)
        const heat = ctx.createLinearGradient(tailX, tailY, 0, 0)
        heat.addColorStop(0, '#ff590000')
        heat.addColorStop(0.65, p.color)
        heat.addColorStop(1, '#fff7b8')
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(0, 0)
        ctx.strokeStyle = heat
        ctx.lineCap = 'round'
        ctx.lineWidth = p.size * 0.38 * (1 - t * 0.6)
        ctx.stroke()
        ctx.fillStyle = '#fffbd6'
        ctx.beginPath()
        ctx.arc(0, 0, 1.25, 0, tau)
        ctx.fill()
      }
      ctx.restore()
    }
    if (alive) frame = requestAnimationFrame(draw)
    else stop()
  }
  frame = requestAnimationFrame(draw)
  return stop
}
