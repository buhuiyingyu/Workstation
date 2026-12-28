import { useEffect, useRef, useState } from 'react'

type Theme = 'light' | 'dark' | 'system'
const themeKey = 'workstation.theme'
const darkMode = window.matchMedia('(prefers-color-scheme: dark)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function preference(value: string | null): Theme {
  return value === 'light' || value === 'dark' ? value : 'system'
}

function isDark(theme: Theme) {
  return theme === 'system' ? darkMode.matches : theme === 'dark'
}

export function useTheme(notify: (text: string) => void) {
  const [theme, setTheme] = useState(() =>
    preference(document.documentElement.style.colorScheme),
  )
  const [systemDark, setSystemDark] = useState(darkMode.matches)
  const transition = useRef<ViewTransition | null>(null)

  function apply(next: Theme, origin?: HTMLElement) {
    const root = document.documentElement
    const scheme = next === 'system' ? '' : next
    function syncScheme() {
      root.style.colorScheme = scheme
      root.classList.toggle('dark', isDark(next))
    }
    transition.current?.skipTransition()
    transition.current = null
    setTheme(next)
    if (
      !origin ||
      isDark(preference(root.style.colorScheme)) === isDark(next) ||
      reducedMotion.matches ||
      !document.startViewTransition
    ) {
      syncScheme()
      return
    }

    const rect = origin.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    )
    root.style.setProperty('--theme-origin', `${x}px ${y}px`)
    root.style.setProperty('--theme-radius', `${radius}px`)
    root.style.viewTransitionName = 'theme-snapshot'
    const reveal = document.startViewTransition(() => {
      // A skipped transition still runs its update. Only the latest choice wins.
      if (transition.current !== reveal) return
      // Capture only the old palette so controls stay clickable during the reveal.
      root.style.viewTransitionName = 'none'
      syncScheme()
    })
    transition.current = reveal
    reveal.finished.then(() => {
      if (transition.current === reveal) transition.current = null
      if (!transition.current) {
        root.style.viewTransitionName = ''
        root.style.removeProperty('--theme-origin')
        root.style.removeProperty('--theme-radius')
      }
    })
  }

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === themeKey || event.key === null)
        apply(preference(event.newValue))
    }
    const update = () => {
      setSystemDark(darkMode.matches)
      const root = document.documentElement
      if (!root.style.colorScheme)
        root.classList.toggle('dark', darkMode.matches)
    }
    update()
    darkMode.addEventListener('change', update)
    window.addEventListener('storage', sync)
    return () => {
      darkMode.removeEventListener('change', update)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function changeTheme(next: Theme, origin: HTMLElement) {
    apply(next, origin)
    try {
      if (next === 'system') localStorage.removeItem(themeKey)
      else localStorage.setItem(themeKey, next)
    } catch {
      notify('主题已切换，浏览器无法保存此偏好。')
    }
  }

  return {
    theme,
    changeTheme,
    isDark: theme === 'system' ? systemDark : theme === 'dark',
  }
}
