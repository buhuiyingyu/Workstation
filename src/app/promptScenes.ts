import type { Prompt } from './prompts'

type Brush = CanvasRenderingContext2D
type Scene = (ctx: Brush, w: number, t: number, dark: boolean) => void
const { sin, cos, PI } = Math
// Use a fixed height for the composition, letting wide previews reveal more sky.
export const height = 300

function glow(ctx: Brush, x: number, y: number, radius: number, color: string) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

function stars(ctx: Brush, w: number, t: number) {
  ctx.fillStyle = '#fff'
  for (let i = 1; i <= 160; i++) {
    const x = ((i * 0.618034) % 1) * w
    const y = (i * i * 11.13) % height
    const r = i % 19 ? 1.4 : 3
    ctx.globalAlpha = 0.52 + 0.4 * sin(i * 5 + t * 1.8)
    ctx.fillRect(x, y, r, r)
    if (r === 3) {
      ctx.fillRect(x - 5, y + 1, 13, 0.8)
      ctx.fillRect(x + 1, y - 5, 0.8, 13)
    }
  }
  ctx.globalAlpha = 1
}

const silk: Scene = (ctx, w, t, dark) => {
  ctx.fillStyle = dark ? '#06132e' : '#ef9997'
  ctx.fillRect(0, 0, w, height)
  glow(ctx, w * 0.25, 175, 210, dark ? '#145e94' : '#ffcf9d')
  glow(ctx, w * 0.8, 110, 170, dark ? '#084669' : '#db7994')
  stars(ctx, w, t)
  ctx.globalCompositeOperation = dark ? 'lighter' : 'screen'
  const colors = ctx.createLinearGradient(0, 0, w, 0)
  colors.addColorStop(0, dark ? '#577dff' : '#ffce99')
  colors.addColorStop(0.48, dark ? '#45ffc9' : '#fff3bd')
  colors.addColorStop(0.74, dark ? '#47e7ff' : '#ffded4')
  colors.addColorStop(1, dark ? '#966fff' : '#ffe58a')
  ctx.strokeStyle = colors
  for (let i = 0; i < 100; i++) {
    const u = i / 100
    const base = 98 + 108 * u
    const lift = 125 * sin(u * 3.7 + t * 0.7)
    const crest = 108 + 45 * cos(t * 0.85 + u * 4)
    const slope = base + 230 - lift - crest
    ctx.globalAlpha = (i % 10 ? 0.15 : 0.45) * (dark ? 1 : 1.8)
    ctx.lineWidth = i % 10 ? 1.1 : 1.6
    ctx.beginPath()
    ctx.moveTo(-10, base + 50 * sin(3 * u + t))
    ctx.bezierCurveTo(
      w * 0.28,
      base - 190 + lift,
      w * 0.46,
      crest + slope,
      w * 0.72,
      crest,
    )
    ctx.bezierCurveTo(
      w * 0.785,
      crest - slope * 0.25,
      w * 0.9,
      50 + 56 * sin(t + u * 2),
      w + 10,
      base + lift * 0.45,
    )
    ctx.stroke()
  }
}

const sunset: Scene = (ctx, w, t, dark) => {
  const sun = w * 0.57
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, dark ? '#b35580' : '#ffa373')
  sky.addColorStop(0.35, dark ? '#ff9473' : '#ffd08c')
  sky.addColorStop(0.62, dark ? '#ffcf90' : '#fff2bc')
  sky.addColorStop(0.63, dark ? '#ed856c' : '#ffc78b')
  sky.addColorStop(1, dark ? '#512f60' : '#ed8d73')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, height)
  glow(ctx, sun, 108, 138, '#ffdd79')
  ctx.fillStyle = dark ? '#fff5bf' : '#fffeec'
  ctx.beginPath()
  ctx.arc(sun, 108, 40, 0, 2 * PI)
  ctx.fill()
  // Stagger the mountain silhouettes around the gap below the sun.
  const ridges = dark
    ? ['#ea846a', '#c85f66', '#99495e', '#603956', '#392943']
    : ['#ffba75', '#f99862', '#ec7e57', '#ce6458', '#9e5153']
  ridges.forEach((color, i) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, 190)
    for (let x = 0; x < w + 2; x += 2) {
      const p = x + i * 74
      const peak =
        14 * sin(p / 37) + 6 * sin(p / 14) + 3 * sin(p / 5) + sin(p * 2)
      const y = 146 + i * 16 - (Math.abs(x - sun) * 126) / w + peak
      ctx.lineTo(x, Math.min(y, 190))
    }
    ctx.lineTo(w, 190)
    ctx.fill()
  })
  for (let i = 0; i < 230; i++) {
    const y = 191 + ((i * 43.3) % 109)
    const x = sun + sin(i * 31) * (i % 2 ? (y - 170) * 0.61 : w / 2)
    ctx.fillStyle = i % 2 ? '#fff2a7bc' : dark ? '#552b5e66' : '#c15d4659'
    ctx.fillRect(x + sin(i + t * 2) * 6, y, 12 + 11 * sin(t * 2 + i * 17), 1.6)
  }
  ctx.strokeStyle = '#542840'
  ctx.lineWidth = 1.8
  for (let i = 0; i < 5; i++) {
    const x = ((w * 0.32 + t * 14 + i * 18) % (w + 40)) - 20
    const y = 81 - 6 * i + 11 * sin(i * 4 + t * 0.55)
    const flap = 5 * sin(t * 5 + i) - 2
    ctx.beginPath()
    ctx.moveTo(x - 8, y + flap)
    ctx.quadraticCurveTo(x - 3, y - 4, x, y)
    ctx.quadraticCurveTo(x + 3, y - 4, x + 8, y + flap)
    ctx.stroke()
  }
}

const orbit: Scene = (ctx, w, t, dark) => {
  ctx.fillStyle = dark ? '#0f0b27' : '#b39add'
  ctx.fillRect(0, 0, w, height)
  if (!dark) glow(ctx, w * 0.7, 215, 265, '#ffb0b3')
  stars(ctx, w, t)
  ctx.translate(w / 2, 135)
  ctx.rotate(-0.39)
  const scale = Math.min(1.45, w / 380)
  ctx.scale(scale, Math.min(0.54, scale * 0.63))
  glow(ctx, 0, 0, 220, dark ? '#8754c0' : '#a165bc')
  ctx.globalCompositeOperation = dark ? 'lighter' : 'screen'
  glow(ctx, 0, 0, 80, dark ? '#e47446' : '#ffbc73')
  ctx.globalAlpha = 0.78
  const dust = dark
    ? ['#ac81ed', '#ffbd73', '#ffe7c9']
    : ['#ffafcf', '#ffdd8c', '#ffffff']
  for (const [j, color] of dust.entries()) {
    ctx.fillStyle = color
    for (let i = 1; i <= 900; i++) {
      const r = i * 0.23
      const spread = sin(i * 76 + j * 4) * cos(i * 0.8)
      const angle =
        (2 * PI * i) / 3 +
        r * 0.031 +
        t * 0.27 +
        sin(t * 0.55) * (1 - r / 210) +
        spread * (j === 0 ? 2 : 0.4)
      const x = r * cos(angle)
      const y = r * sin(angle) + sin(i * 47) * 9
      const size = 1.3 + sin(i * 23 + t * 2) * 0.83
      ctx.fillRect(x, y, size, size * 1.8)
    }
  }
  glow(ctx, 0, 0, 39, '#fffecf')
}

export function motionFor({ name, body, effect }: Omit<Prompt, 'id'>) {
  const scenes = { silk, sunset, orbit }
  const text = name + ' ' + body
  const seed = Array.from(name).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    0,
  )
  const scene =
    effect !== 'auto'
      ? scenes[effect]
      : /极光|流光|光丝|丝带|纱|波浪|aurora|silk|wave/i.test(text)
        ? silk
        : /落日|日落|山|夕阳|黄昏|湖|海|sunset|mountain/i.test(text)
          ? sunset
          : /星|宇宙|粒子|漩涡|galaxy|orbit|star/i.test(text)
            ? orbit
            : silk
  const speed = /快速|加速|fast/i.test(text)
    ? 1.8
    : /缓慢|缓缓|slow/i.test(text)
      ? 0.7
      : 1
  return { scene, speed, offset: (seed % 100) / 15 }
}
