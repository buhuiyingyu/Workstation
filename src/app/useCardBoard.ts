import {
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  type FocusEvent,
  type PointerEvent,
  type MouseEvent,
} from 'react'

const compact = matchMedia(
  '(max-width: 760px) and (orientation: portrait), (max-width: 560px)',
)
const initialCard = () => (compact.matches ? 'practice' : undefined)

export function useCardBoard(blocked: boolean) {
  const [active, setActive] = useState(initialCard)
  const boardRef = useRef<HTMLDivElement>(null)
  const delay = useRef(0)
  const touch = useRef(false)

  // Tie the reveal to card changes so button wave updates cannot restart it.
  useLayoutEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const extras = boardRef.current?.querySelectorAll('.expanded .extra')
    if (!extras?.length) return
    const animations = Array.from(extras, (el) =>
      el.animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, delay: 110, easing: 'ease', fill: 'backwards' },
      ),
    )
    return () => animations.forEach((animation) => animation.cancel())
  }, [active])

  useEffect(() => {
    function reset() {
      clearTimeout(delay.current)
      setActive(initialCard())
    }
    function escape(event: KeyboardEvent) {
      if (!blocked && event.key === 'Escape') reset()
    }
    compact.addEventListener('change', reset)
    window.addEventListener('keydown', escape)
    return () => {
      clearTimeout(delay.current)
      compact.removeEventListener('change', reset)
      window.removeEventListener('keydown', escape)
    }
  }, [blocked])

  function select(id?: string) {
    clearTimeout(delay.current)
    setActive(id)
  }

  function card(id: string) {
    return {
      id,
      className: active === id ? 'card expanded' : 'card',
      onPointerEnter(event: PointerEvent<HTMLElement>) {
        if (blocked || compact.matches || event.pointerType === 'touch') return
        const node = event.currentTarget
        clearTimeout(delay.current)
        delay.current = window.setTimeout(() => {
          if (node.matches(':hover')) setActive(id)
        }, 80)
      },
      onFocus(event: FocusEvent<HTMLElement>) {
        if (event.target.matches(':focus-visible')) select(id)
      },
      onPointerDown(event: PointerEvent<HTMLElement>) {
        touch.current = event.pointerType === 'touch'
      },
      onClickCapture(event: MouseEvent<HTMLElement>) {
        // Tap a collapsed heading once to reveal its actions. Enter follows it directly.
        if (
          active !== id &&
          event.detail &&
          (touch.current || compact.matches) &&
          (event.target as Element).closest('.title')
        ) {
          event.preventDefault()
          event.stopPropagation()
          select(id)
        }
      },
    }
  }

  const board = {
    ref: boardRef,
    'data-active': active,
    onBlur(event: FocusEvent<HTMLElement>) {
      if (
        !blocked &&
        event.relatedTarget &&
        !event.currentTarget.contains(event.relatedTarget)
      )
        select(initialCard())
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      if (blocked || compact.matches || event.pointerType === 'touch') return
      clearTimeout(delay.current)
      const board = event.currentTarget
      delay.current = window.setTimeout(
        () =>
          setActive(
            board.querySelector(':focus-visible')?.closest('.card')?.id,
          ),
        120,
      )
    },
  }
  return { board, card }
}
