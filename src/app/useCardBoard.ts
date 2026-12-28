import {
  useEffect,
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
  const delay = useRef(0)
  const touch = useRef(false)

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
