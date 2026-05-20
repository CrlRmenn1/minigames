import { useState } from 'react'
import './App.css'
import { Hub } from './components/Hub'
import { PersonaGame } from './components/PersonaGame'
import { EmailGame } from './components/EmailGame'

type ActiveGame = 'hub' | 'persona' | 'email'

function App() {
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub')

  if (activeGame === 'persona') {
    return <PersonaGame onBack={() => setActiveGame('hub')} />
  }

  if (activeGame === 'email') {
    return <EmailGame onBack={() => setActiveGame('hub')} />
  }

  return <Hub onPlayPersona={() => setActiveGame('persona')} onPlayEmail={() => setActiveGame('email')} />
}

export default App
