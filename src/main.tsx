import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'

document.title = import.meta.env.VITE_APP_TITLE || 'Workstation'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
