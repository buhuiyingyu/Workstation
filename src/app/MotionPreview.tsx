import { useEffect, useRef } from 'react'
import type { Prompt } from './prompts'
import { height, motionFor } from './promptScenes'

export default function MotionPreview({
  prompt,
}: {
  prompt: Omit<Prompt, 'id'>
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { scene, speed, offset } = motionFor(prompt)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let frame = 0
    let last = 0
    let time = offset
    function paint() {
      if (!ctx || !canvas.height) return
      const scale = canvas.height / height
      ctx.save()
      ctx.scale(scale, scale)
      scene(ctx, canvas.width / scale, time, root.classList.contains('dark'))
      ctx.restore()
    }
    function tick(now: number) {
      if (now - last >= 32) {
        time += (Math.min(now - last, 80) * speed) / 1000
        last = now
        paint()
      }
      frame = requestAnimationFrame(tick)
    }
    function refresh() {
      cancelAnimationFrame(frame)
      if (!canvas.clientWidth || !canvas.clientHeight || document.hidden) return
      const ratio = Math.min(devicePixelRatio, 2)
      const width = Math.round(canvas.clientWidth * ratio)
      const h = Math.round(canvas.clientHeight * ratio)
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== h) canvas.height = h
      paint()
      if (!reduced.matches) frame = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(canvas)
    // Repaint when the new palette is revealed, including static previews.
    const theme = new MutationObserver(paint)
    theme.observe(root, { attributes: true, attributeFilter: ['class'] })
    reduced.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      observer.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [scene, speed, offset])
  return <canvas className="block size-full" ref={ref} aria-hidden="true" />
}
