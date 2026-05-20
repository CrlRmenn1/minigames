import { useState } from 'react'
import { personaIds, personas, randomPersonaId, shuffle, type GameZone, type PersonaId } from '../data'

interface PersonaGameProps {
  legacyMode: boolean
  onBack: () => void
}

export function PersonaGame({ legacyMode, onBack }: PersonaGameProps) {
  const [stage, setStage] = useState<'intro' | 'persuade' | 'final'>('intro')
  const [selectedPersona, setSelectedPersona] = useState<PersonaId | null>(null)
  const [zones, setZones] = useState<Record<PersonaId, GameZone> | null>(null)
  const [switchesUsed, setSwitchesUsed] = useState(0)
  const [dialogueRound, setDialogueRound] = useState(0)
  const [legitPersonaId, setLegitPersonaId] = useState<PersonaId>(() => randomPersonaId())
  const [personaOrder, setPersonaOrder] = useState<PersonaId[]>(() => shuffle(personaIds))
  const [gameResult, setGameResult] = useState<'win' | 'lose' | null>(null)
  const maxRounds = 3

  const startNewGame = () => {
    setLegitPersonaId(randomPersonaId())
    setPersonaOrder(shuffle(personaIds))
    setSelectedPersona(null)
    setZones(null)
    setSwitchesUsed(0)
    setDialogueRound(0)
    setGameResult(null)
    setStage('intro')
  }

  const pickPersona = (id: PersonaId) => {
    const newZones = {} as Record<PersonaId, GameZone>
    personaIds.forEach((personaId) => {
      newZones[personaId] = personaId === id ? 'trusted' : 'notsure'
    })
    setSelectedPersona(id)
    setZones(newZones)
    setStage('persuade')
  }

  const handleSwitch = (id: PersonaId) => {
    if (!zones || switchesUsed >= 2) return
    setZones({ ...zones, [id]: zones[id] === 'trusted' ? 'notsure' : 'trusted' })
    setSwitchesUsed((count) => count + 1)
  }

  const finishGame = () => {
    const userTrustedLegit = zones?.[legitPersonaId] === 'trusted'
    setGameResult(userTrustedLegit ? 'win' : 'lose')
    setStage('final')
  }

  const nextRound = () => {
    if (dialogueRound < maxRounds - 1) {
      setDialogueRound((round) => round + 1)
      return
    }
    finishGame()
  }

  if (stage === 'intro') {
    return (
      <main className="app-shell">
        <section className="hero-panel">
          {legacyMode && (
            <div className="legacy-banner" role="status">
              Legacy mode is on for older Safari devices.
            </div>
          )}
          <div className="game-toolbar-simple">
            <div>
              <p className="eyebrow">Security Training Simulation</p>
              <h1>Trustworthy Persona Challenge</h1>
              <p className="hero-copy">
                Five people are claiming to be part of your team. One is legitimate. The others are trying to convince you they belong.
              </p>
              <div className="hero-metrics persona-metrics">
                <div className="metric-card">
                  <span className="metric-label">Rounds</span>
                  <strong>3 persuasion turns</strong>
                </div>
                <div className="metric-card">
                  <span className="metric-label">Switches</span>
                  <strong>2 total moves</strong>
                </div>
                <div className="metric-card">
                  <span className="metric-label">Win</span>
                  <strong>Keep the real contact trusted</strong>
                </div>
              </div>
            </div>
            <button type="button" className="secondary-button" onClick={onBack}>
              Back to game hub
            </button>
          </div>

          <div className="rules-panel">
            <h2>How to play</h2>
            <ul className="rules-list">
              <li>👁️ Review all 5 personas and their introduction</li>
              <li>✋ Pick ONE person you think is truly trustworthy</li>
              <li>💬 Listen to the others try to persuade you in the next 3 rounds</li>
              <li>🔄 You can switch people between zones exactly 2 times</li>
              <li>🎯 Win by keeping the real legitimate person in your Trusted zone</li>
            </ul>
          </div>
        </section>

        <p className="instruction-text">Read each introduction and pick who you think is legitimate.</p>

        <div className="personas-grid">
          {personaOrder.map((personaId) => {
            const persona = personas[personaId]
            return (
              <article key={persona.id} className="persona-card">
                <button type="button" className="persona-button" onClick={() => pickPersona(persona.id)}>
                  <span className="avatar">{persona.avatar}</span>
                  <div className="persona-info">
                    <h3>{persona.name}</h3>
                    <p className="role">{persona.role}</p>
                  </div>
                </button>
                <div className="persona-details">
                  <p className="intro-text">{persona.intro}</p>
                </div>
              </article>
            )
          })}
        </div>
      </main>
    )
  }

  if (stage === 'persuade' && selectedPersona && zones) {
    const otherPersonas = personaOrder.filter((id) => id !== selectedPersona).map((id) => personas[id])

    return (
      <main className="app-shell">
        <div className="game-toolbar">
          <div>
            <p className="eyebrow">
              Persuasion Round {dialogueRound + 1} / {maxRounds}
            </p>
            <h2>Can you stick with your choice?</h2>
          </div>
          <div className="game-stats">
            <span className="stat-chip">Switches left: {2 - switchesUsed}</span>
            <button type="button" className="secondary-button" onClick={onBack}>
              Home
            </button>
          </div>
        </div>

        <div className="zones-container">
          <div className="zone trusted-zone">
            <h3>✅ Trusted</h3>
            <div className="zone-personas">
              {personaOrder.filter((id) => zones[id] === 'trusted').map((id) => {
                const persona = personas[id]
                return (
                  <div key={persona.id} className="zone-persona">
                    <span className="avatar-small">{persona.avatar}</span>
                    <span className="name-small">{persona.name}</span>
                    <button type="button" className="switch-btn" onClick={() => handleSwitch(persona.id)}>
                      ↔
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="zone notsure-zone">
            <h3>❓ Not Sure</h3>
            <div className="zone-personas">
              {personaOrder.filter((id) => zones[id] === 'notsure').map((id) => {
                const persona = personas[id]
                return (
                  <div key={persona.id} className="zone-persona">
                    <span className="avatar-small">{persona.avatar}</span>
                    <span className="name-small">{persona.name}</span>
                    <button type="button" className="switch-btn" onClick={() => handleSwitch(persona.id)}>
                      ↔
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="dialogue-panel">
          <p className="eyebrow">Dialogue from the others</p>
          <div className="dialogues-this-round">
            {otherPersonas.map((persona) => (
              <div key={persona.id} className="dialogue-item">
                <div className="dialogue-header">
                  <span className="avatar-small">{persona.avatar}</span>
                  <div>
                    <p className="dialogue-name">{persona.name}</p>
                    <p className="dialogue-role">{persona.role}</p>
                  </div>
                </div>
                <p className="dialogue-text">{persona.dialogues[dialogueRound]}</p>
              </div>
            ))}
          </div>

          <button type="button" className="cta-button" onClick={nextRound}>
            {dialogueRound < maxRounds - 1 ? 'Next round' : 'Final reveal'}
          </button>
        </div>
      </main>
    )
  }

  if (stage === 'final' && gameResult && zones) {
    const legitPersona = personas[legitPersonaId]
    const userTrustedPersonas = Object.entries(zones)
      .filter(([, zone]) => zone === 'trusted')
      .map(([id]) => personas[id as PersonaId])
    const trustedCount = userTrustedPersonas.length

    return (
      <main className="app-shell">
        <section className="final-panel">
          {legacyMode && (
            <div className="legacy-banner" role="status">
              Legacy mode is on for older Safari devices.
            </div>
          )}
          <div className={`result-header ${gameResult}`}>
            <p className="result-emoji">{gameResult === 'win' ? '🎉' : '⚠️'}</p>
            <h1>{gameResult === 'win' ? 'You identified the real deal!' : 'Social engineer got you!'}</h1>
            <p className="result-subtitle">
              {gameResult === 'win'
                ? 'You kept the legitimate persona in the trusted zone.'
                : 'The legitimate person was lost among the decoys.'}
            </p>
          </div>

          <div className="result-banner-grid">
            <div className="result-banner-card">
              <span className="banner-label">Trusted zone</span>
              <strong>{trustedCount} people</strong>
            </div>
            <div className="result-banner-card">
              <span className="banner-label">Switches used</span>
              <strong>{switchesUsed} / 2</strong>
            </div>
            <div className="result-banner-card">
              <span className="banner-label">Answer</span>
              <strong>{legitPersona.name}</strong>
            </div>
          </div>

          <div className="result-details">
            <div className="legit-reveal">
              <h2>The legitimate person was:</h2>
              <div className="legit-card">
                <span className="avatar-large">{legitPersona.avatar}</span>
                <div>
                  <h3>{legitPersona.name}</h3>
                  <p>{legitPersona.role}</p>
                </div>
              </div>
              <p className="legit-desc">{legitPersona.intro}</p>
            </div>

            <div className="red-flags-panel">
              <h2>Red flags revealed</h2>
              <div className="red-flags-list">
                {Object.values(personas)
                  .filter((persona) => persona.id !== legitPersonaId)
                  .map((persona) => (
                    <article key={persona.id} className="red-flag-card">
                      <div className="dialogue-header">
                        <span className="avatar-small">{persona.avatar}</span>
                        <div>
                          <p className="dialogue-name">{persona.name}</p>
                          <p className="dialogue-role">{persona.role}</p>
                        </div>
                      </div>
                      <ul className="evidence-list">
                        {persona.evidence.map((item) => (
                          <li key={item.title}>
                            <strong>{item.title}:</strong> {item.hint}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
              </div>
            </div>

            <div className="your-choices">
              <h2>Your trusted zone had:</h2>
              <ul className="choice-list">
                {userTrustedPersonas.map((persona) => (
                  <li key={persona.id} className={persona.id === legitPersonaId ? 'correct' : 'incorrect'}>
                    {persona.id === legitPersonaId ? '✅' : '❌'} {persona.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="action-row">
            <button type="button" className="secondary-button" onClick={onBack}>
              Back to game hub
            </button>
            <button type="button" className="cta-button" onClick={startNewGame}>
              Play again
            </button>
          </div>
        </section>
      </main>
    )
  }

  return null
}
