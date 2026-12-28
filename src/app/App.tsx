import { useLayoutEffect, useRef } from 'react'
import Home from './Home'
import Overlay from './Overlay'
import Reader from './Reader'
import { Workspace, useWorkspaceState } from './workspace'
import '../styles/globals.css'
import '../styles/base.css'
import '../styles/home.css'
import '../styles/cards.css'
import '../styles/tools.css'

function Notice({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !text) return
    el.showPopover?.()
    return () => el.hidePopover?.()
  }, [text])
  return (
    <div ref={ref} id="msg" role="status" hidden={!text} popover="manual">
      {text}
    </div>
  )
}
export default function App() {
  const state = useWorkspaceState()
  const { page, detail, focus, panel, message } = state
  const listing = page === 'projects' || page === 'resource'
  return (
    <Workspace.Provider value={state}>
      <div
        className={[
          'workspace',
          detail && 'detail',
          focus && 'focus',
          listing && 'listing',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {page === 'home' ? <Home /> : <Reader listing={listing} />}
        {panel && <Overlay panel={panel} />}
        <Notice text={message} />
      </div>
    </Workspace.Provider>
  )
}
