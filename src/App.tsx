import { useEffect, useState } from 'react'
import './App.css'
import { Hub } from './components/Hub'
import { PersonaGame } from './components/PersonaGame'
import { EmailGame } from './components/EmailGame'

type ActiveGame = 'hub' | 'persona' | 'email'

function detectLegacyMode() {
  if (typeof window === 'undefined') {
    return false
  }

  const userAgent = navigator.userAgent
  const safariMatch = /Version\/(\d+)/.exec(userAgent)
  const safariVersion = safariMatch ? Number.parseInt(safariMatch[1], 10) : Number.NaN
  const isSafari = /Safari/.test(userAgent) && !/Chrome|CriOS|FxiOS|EdgiOS/.test(userAgent)
  const isAppleMobile = /iPad|iPhone|iPod/.test(userAgent)
  const lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return Boolean(isSafari && isAppleMobile && Number.isFinite(safariVersion) && safariVersion <= 14) || lowMotion
}

function App() {
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub')
  const [legacyMode] = useState(() => detectLegacyMode())

  useEffect(() => {
    document.documentElement.classList.toggle('legacy-mode', legacyMode)

    return () => {
      document.documentElement.classList.remove('legacy-mode')
    }
  }, [legacyMode])

  if (activeGame === 'persona') {
    return <PersonaGame legacyMode={legacyMode} onBack={() => setActiveGame('hub')} />
  }

  if (activeGame === 'email') {
    return <EmailGame legacyMode={legacyMode} onBack={() => setActiveGame('hub')} />
  }

  return <Hub legacyMode={legacyMode} onPlayPersona={() => setActiveGame('persona')} onPlayEmail={() => setActiveGame('email')} />
}

export default App
