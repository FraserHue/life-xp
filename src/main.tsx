import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/rubik/wght.css'
import './index.css'
import App from './App.tsx'
import { isTimerWindow } from './desktop.ts'
import TimerWindow from './TimerWindow.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isTimerWindow ? <TimerWindow /> : <App />}
  </StrictMode>,
)
