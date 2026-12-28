import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import Xiaosui from './Xiaosui'
import '../styles/companion.css'

const idleMs = 10_000
type Point = { x: number; y: number }
type Drag = { id: number; start: Point; origin: Point; moved: boolean }

function bounds() {
  const width = window.innerWidth <= 760 || window.innerHeight <= 520 ? 50 : 76
  const height = Math.round((width * 64) / 42)
  return {
    width,
    height,
    maxX: Math.max(0, innerWidth - width),
    maxY: Math.max(0, innerHeight - height),
  }
}
function clamp(value: number, max: number) {
  return Math.min(max, Math.max(0, value))
}
function position(point: Point, box: ReturnType<typeof bounds>) {
  return { x: clamp(point.x, box.maxX), y: clamp(point.y, box.maxY) }
}

export default function Companion({
  night,
  noteCount,
}: {
  night: boolean
  noteCount: number
}) {
  const [box, setBox] = useState(bounds)
  const [free, setFree] = useState(() =>
    position(
      {
        x: box.maxX - Math.round(box.width * 0.6),
        y: box.maxY - (box.width < 60 ? 5 : 30),
      },
      box,
    ),
  )
  const [docked, setDocked] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [action, setAction] = useState<'jump' | 'write' | 'greet' | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const dockTimer = useRef(0)
  const actionTimer = useRef(0)
  const previous = useRef({ night, noteCount })
  // Docking only changes the displayed position. Keep the last drop point for recall.
  const spot = position(free, box)
  const right = spot.x > box.maxX / 2
  const tuck = Math.round(box.width * 0.38)
  const x = docked ? (right ? box.maxX + tuck : -tuck) : spot.x
  const y = spot.y

  function scheduleDock() {
    window.clearTimeout(dockTimer.current)
    dockTimer.current = window.setTimeout(() => setDocked(true), idleMs)
  }
  function reactTo(next: 'jump' | 'write' | 'greet') {
    window.clearTimeout(actionTimer.current)
    setAction(next)
    actionTimer.current = window.setTimeout(
      () => setAction(null),
      next === 'write' ? 1700 : next === 'greet' ? 1100 : 500,
    )
  }
  useEffect(() => {
    scheduleDock()
    const resize = () => setBox(bounds())
    window.addEventListener('resize', resize)
    return () => {
      window.clearTimeout(dockTimer.current)
      window.clearTimeout(actionTimer.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    const last = previous.current
    previous.current = { night, noteCount }
    if (noteCount > last.noteCount) reactTo('write')
    else if (night !== last.night) reactTo('greet')
  }, [night, noteCount])

  useEffect(() => {
    const el = button.current
    if (!el || dragging) return
    function look(event: globalThis.PointerEvent) {
      if (event.pointerType === 'touch') return
      const dx = event.clientX - x - box.width / 2
      const dy = event.clientY - y - box.height / 2
      const nearby = Math.hypot(dx, dy) < 180
      el?.style.setProperty(
        '--look-x',
        nearby ? String(Math.sign(dx) * (right ? -1 : 1)) : '0',
      )
      el?.style.setProperty('--look-y', nearby ? String(Math.sign(dy)) : '0')
    }
    window.addEventListener('pointermove', look)
    return () => window.removeEventListener('pointermove', look)
  }, [x, y, right, box, dragging])

  function grab(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return
    window.clearTimeout(dockTimer.current)
    const rect = e.currentTarget.getBoundingClientRect()
    drag.current = {
      id: e.pointerId,
      start: { x: e.clientX, y: e.clientY },
      origin: { x: rect.left, y: rect.top },
      moved: false,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const held = drag.current
    if (!held) {
      if (!docked) scheduleDock()
      return
    }
    if (held.id !== e.pointerId) return
    const dx = e.clientX - held.start.x,
      dy = e.clientY - held.start.y
    if (!held.moved && Math.hypot(dx, dy) < 4) return
    held.moved = true
    setDragging(true)
    setDocked(false)
    setFree(position({ x: held.origin.x + dx, y: held.origin.y + dy }, box))
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    const held = drag.current
    if (!held || held.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    if (!held.moved && e.type === 'pointerup') wake()
    else scheduleDock()
  }
  function wake() {
    setDocked(false)
    scheduleDock()
    reactTo('jump')
  }
  function step(e: KeyboardEvent<HTMLButtonElement>) {
    const amount = e.shiftKey ? 40 : 10
    const dx =
      e.key === 'ArrowLeft' ? -amount : e.key === 'ArrowRight' ? amount : 0
    const dy =
      e.key === 'ArrowUp' ? -amount : e.key === 'ArrowDown' ? amount : 0
    if (!dx && !dy) return
    e.preventDefault()
    setDocked(false)
    setFree(position({ x: x + dx, y: y + dy }, box))
    scheduleDock()
  }
  return (
    <button
      type="button"
      ref={button}
      className="companion"
      aria-label="小穗"
      aria-description="拖动或用方向键移动，收边后点击可回到原位"
      data-side={right ? 'right' : 'left'}
      data-docked={docked}
      data-dragging={dragging}
      data-action={dragging ? undefined : action}
      style={{
        width: box.width,
        height: box.height,
        transform: `translate3d(${x}px, ${y}px, 0)`,
      }}
      onPointerDown={grab}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={step}
      onClick={(e) => {
        if (e.detail === 0) wake()
      }}
    >
      <Xiaosui
        seated={night && !dragging && !docked}
        writing={action === 'write' && !dragging}
      />
    </button>
  )
}
