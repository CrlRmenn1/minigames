import { useEffect, useState } from 'react'
import { emailScenarios, shuffle, type EmailPart, type EmailScenario } from '../data'

interface EmailGameProps {
  legacyMode: boolean
  onBack: () => void
}

interface RoundSummary {
  scenario: EmailScenario
  score: number
  found: number
  wrong: number
  attackChoiceId: string | null
  attackCorrect: boolean | null
}

export function EmailGame({ legacyMode, onBack }: EmailGameProps) {
  const [stage, setStage] = useState<'intro' | 'hunt' | 'final'>('intro')
  const [deck, setDeck] = useState<EmailScenario[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [roundFoundIds, setRoundFoundIds] = useState<string[]>([])
  const [roundWrongIds, setRoundWrongIds] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const [history, setHistory] = useState<RoundSummary[]>([])
  const [bestScore, setBestScore] = useState<number | null>(null)
  const [runs, setRuns] = useState<RoundSummary[][]>([])
  const [showSolutions, setShowSolutions] = useState(false)
  const [detectionToast, setDetectionToast] = useState<string | null>(null)
  const [attackChoiceLocked, setAttackChoiceLocked] = useState(false)
  const [selectedAttackTypeId, setSelectedAttackTypeId] = useState<string | null>(null)
  const [attackFeedback, setAttackFeedback] = useState<string | null>(null)

  const currentScenario = deck[currentIndex] ?? null
  const currentIndicators = currentScenario ? currentScenario.targets.filter((target) => target.isIndicator) : []
  const currentFound = currentScenario ? currentIndicators.filter((target) => roundFoundIds.includes(target.id)) : []
  const totalFound = history.reduce((total, item) => total + item.found, 0)
  const totalWrong = history.reduce((total, item) => total + item.wrong, 0)
  const attackHits = history.filter((item) => item.attackCorrect).length

  useEffect(() => {
    try {
      const raw = localStorage.getItem('emailGameStats')
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed?.bestScore != null) setBestScore(parsed.bestScore)
      if (parsed?.runs) setRuns(parsed.runs)
    } catch {
      // ignore storage read failures
    }
  }, [])

  const startGame = () => {
    // Create a deck copy and inject non-indicator decoys for progressive difficulty.
    const base = shuffle(emailScenarios).slice(0, 5)
    const nextDeck = base.map((sc, idx) => {
      // deep clone scenario so we don't mutate shared data
      const copy: EmailScenario = JSON.parse(JSON.stringify(sc))
      // for later emails, increase decoys to make it harder
      const decoyCount = idx // 0..4 -> increases with index
      const nonIndicators = copy.targets.filter((t) => !t.isIndicator)
      for (let d = 0; d < decoyCount; d++) {
        if (nonIndicators.length === 0) break
        const pick = nonIndicators[Math.floor(Math.random() * nonIndicators.length)]
        // insert the decoy as a target reference into a random body line
        const lineIndex = Math.floor(Math.random() * copy.body.length)
        const line = copy.body[lineIndex]
        const decoyPart = { kind: 'target', targetId: pick.id, text: pick.label, emphasis: 'link' } as EmailPart
        // insert at a random position in parts
        const pos = Math.floor(Math.random() * (line.parts.length + 1))
        line.parts.splice(pos, 0, decoyPart)
      }
      return copy
    })
    setDeck(nextDeck)
    setCurrentIndex(0)
    setRoundFoundIds([])
    setRoundWrongIds([])
    setScore(0)
    setHistory([])
    setShowSolutions(false)
    setDetectionToast(null)
    setSelectedAttackTypeId(null)
    setAttackChoiceLocked(false)
    setAttackFeedback(null)
    setStage('hunt')
  }

  const finishGame = () => {
    setStage('final')
  }

  const persistRun = (finalHistory: RoundSummary[], finalScore: number) => {
    try {
      const newRuns = [...runs, finalHistory]
      setRuns(newRuns)
      const newBest = bestScore == null ? finalScore : Math.max(bestScore, finalScore)
      setBestScore(newBest)
      localStorage.setItem('emailGameStats', JSON.stringify({ bestScore: newBest, runs: newRuns }))
    } catch (e) {
      // ignore
    }
  }

  const handleTargetClick = (targetId: string) => {
    if (!currentScenario) return
    const target = currentScenario.targets.find((item) => item.id === targetId)
    if (!target) return
    if (roundFoundIds.includes(targetId) || roundWrongIds.includes(targetId)) return

    if (target.isIndicator) {
      setRoundFoundIds((current) => [...current, targetId])
      setScore((current) => current + 20)
      setDetectionToast(`Indicator detected: ${target.label}`)
      window.setTimeout(() => setDetectionToast(null), 1400)
      return
    }

    setRoundWrongIds((current) => [...current, targetId])
    setScore((current) => Math.max(0, current - 8))
  }

  const handleAttackTypeSelect = (attackTypeId: string) => {
    if (!currentScenario || attackChoiceLocked) return
    setSelectedAttackTypeId(attackTypeId)
    setAttackChoiceLocked(true)
    const isCorrect = attackTypeId === currentScenario.correctAttackTypeId
    setAttackFeedback(isCorrect ? 'Correct attack type spotted.' : 'Close, but that is not the main technique here.')
    if (isCorrect) {
      setScore((current) => current + 10)
    }
    window.setTimeout(() => setAttackFeedback(null), 1500)
  }

  const nextEmail = () => {
    if (!currentScenario) return

    const roundScore = Math.max(0, currentFound.length * 20 - roundWrongIds.length * 8)
    const attackCorrect = currentScenario ? selectedAttackTypeId === currentScenario.correctAttackTypeId : null
    const attackBonus = attackCorrect ? 10 : 0
    setHistory((current) => [
      ...current,
      { scenario: currentScenario, score: roundScore + attackBonus, found: currentFound.length, wrong: roundWrongIds.length, attackChoiceId: selectedAttackTypeId, attackCorrect },
    ])

    if (currentIndex >= deck.length - 1) {
      // persist run and finish
      const finalHistory = [
        ...history,
        { scenario: currentScenario, score: roundScore + attackBonus, found: currentFound.length, wrong: roundWrongIds.length, attackChoiceId: selectedAttackTypeId, attackCorrect },
      ]
      persistRun(finalHistory, score + roundScore + attackBonus)
      finishGame()
      return
    }

    setCurrentIndex((current) => current + 1)
    setRoundFoundIds([])
    setRoundWrongIds([])
    setSelectedAttackTypeId(null)
    setAttackChoiceLocked(false)
    setAttackFeedback(null)
  }

  const resetGame = () => {
    setDeck([])
    setCurrentIndex(0)
    setRoundFoundIds([])
    setRoundWrongIds([])
    setScore(0)
    setHistory([])
    setSelectedAttackTypeId(null)
    setAttackChoiceLocked(false)
    setAttackFeedback(null)
    setDetectionToast(null)
    setStage('intro')
  }

  const renderTarget = (part: Extract<EmailPart, { kind: 'target' }>) => {
    if (!currentScenario) return null
    const target = currentScenario.targets.find((item) => item.id === part.targetId)
    if (!target) return null
    const statusClass = roundFoundIds.includes(target.id) ? 'found' : roundWrongIds.includes(target.id) ? 'wrong' : ''

    // when showing solutions, mark true indicators visibly
    const solutionClass = showSolutions && target.isIndicator ? 'solution' : ''

    return (
      <button
        key={`${currentScenario.id}-${target.id}-${part.text}`}
        type="button"
        className={`mail-target ${part.emphasis ?? 'link'} ${statusClass} ${solutionClass}`}
        onClick={() => handleTargetClick(target.id)}
      >
        {part.text}
      </button>
    )
  }

  if (stage === 'intro') {
    return (
      <main className="app-shell">
        <section className="hero-panel email-intro-panel">
          {legacyMode && (
            <div className="legacy-banner" role="status">
              Legacy mode is on for older Safari devices.
            </div>
          )}
          <div className="game-toolbar-simple">
            <div>
              <p className="eyebrow">Email Threat Training</p>
              <h1>Phishing Email Hunt</h1>
              <p className="hero-copy">Five inbox emails. Click the suspicious text and stack your score.</p>
            </div>
            <button type="button" className="secondary-button" onClick={onBack}>
              Back to game hub
            </button>
          </div>

          <button type="button" className="cta-button" onClick={startGame}>
            Open inbox
          </button>
        </section>
      </main>
    )
  }

  if (stage === 'hunt' && currentScenario) {
    return (
      <main className="app-shell email-shell">
        {legacyMode && (
          <div className="legacy-banner" role="status">
            Legacy mode is on for older Safari devices.
          </div>
        )}
        <div className="game-toolbar email-toolbar">
          <div>
            <p className="eyebrow">Inbox</p>
            <h2>Phishing Email Hunt</h2>
          </div>
          <div className="game-stats email-stats">
            <span className="stat-chip">Email {currentIndex + 1} / {deck.length}</span>
            <span className="stat-chip">Points: {score}</span>
            <span className="stat-chip">Found: {currentFound.length} / {currentIndicators.length}</span>
            {bestScore != null && <span className="stat-chip">Best: {bestScore}</span>}
            <button type="button" className="secondary-button" onClick={onBack}>
              Home
            </button>
          </div>
        </div>

        <section className="mail-card gmail-card">
          <div className="mail-topbar gmail-topbar">
            <span className="gmail-logo">Gmail</span>
            <div className="gmail-toolbar-chips">
              <span className="gmail-chip external-chip">External</span>
              <span className="gmail-chip inbox-chip">Inbox</span>
            </div>
          </div>

          {detectionToast && (
            <div className="detection-toast" role="status" aria-live="polite">
              {detectionToast}
            </div>
          )}

          <div className="mail-header-block gmail-header-block">
            <h3 className="gmail-subject">{currentScenario.subject}</h3>

            <div className="gmail-sender-row">
              <div className="gmail-avatar">{currentScenario.fromName[0]}</div>
              <div className="gmail-sender-copy">
                <div className="gmail-sender-line">
                  <span className="gmail-sender-name">{currentScenario.fromName}</span>
                  <span className="gmail-sender-email">&lt;{currentScenario.fromEmail}&gt;</span>
                </div>
                <div className="gmail-meta-line">
                  <span>to me</span>
                  <span className="gmail-dot">•</span>
                  <span>{currentScenario.date}</span>
                </div>
              </div>
            </div>

            <div className="gmail-chip-row">
              <button type="button" className={`gmail-small-chip ${roundFoundIds.includes(currentScenario.targets.find((target) => target.id.endsWith('from'))?.id ?? '') ? 'found' : ''}`} onClick={() => handleTargetClick(currentScenario.targets.find((target) => target.id.endsWith('from'))?.id ?? '')}>
                From
              </button>
              <button type="button" className={`gmail-small-chip ${roundFoundIds.includes(currentScenario.targets.find((target) => target.id.endsWith('replyto'))?.id ?? '') ? 'found' : ''}`} onClick={() => handleTargetClick(currentScenario.targets.find((target) => target.id.endsWith('replyto'))?.id ?? '')}>
                Reply-To
              </button>
            </div>
          </div>

          <div className="mail-body gmail-body">
            {currentScenario.body.map((line) => (
              <p key={line.id} className="mail-line gmail-line">
                {line.parts.map((part, index) =>
                  part.kind === 'text' ? (
                    <span key={`${line.id}-${index}`}>{part.text}</span>
                  ) : (
                    <span key={`${line.id}-${index}`}>{renderTarget(part)}</span>
                  ),
                )}
              </p>
            ))}
          </div>

          <div className="attack-panel">
            <div className="attack-panel-header">
              <h4>What attack type is this?</h4>
              <p>Choose the most likely technique used by the attacker.</p>
            </div>

            <div className="attack-options">
              {currentScenario.attackTypes.map((attackType) => {
                const isActive = selectedAttackTypeId === attackType.id
                return (
                  <button
                    key={attackType.id}
                    type="button"
                    className={`attack-option ${isActive ? 'active' : ''}`}
                    onClick={() => handleAttackTypeSelect(attackType.id)}
                    disabled={attackChoiceLocked}
                    aria-pressed={isActive}
                  >
                    <span className="attack-option-label">{attackType.label}</span>
                    <span className="attack-option-hint">{attackType.hint}</span>
                  </button>
                )
              })}
            </div>

            {attackFeedback && <div className="attack-feedback" role="status">{attackFeedback}</div>}
          </div>

          <div className="mail-footer gmail-footer">
            <p className="mail-footer-note">Tip: some clues are subtle. Check sender details and attached files.</p>
            <button type="button" className="secondary-button" onClick={nextEmail}>
              {currentIndex === deck.length - 1 ? 'Finish inbox' : 'Next email'}
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (stage === 'final') {
    return (
      <main className="app-shell">
        <section className="final-panel email-final-panel">
          {legacyMode && (
            <div className="legacy-banner" role="status">
              Legacy mode is on for older Safari devices.
            </div>
          )}
          <div className="result-header win">
            <p className="result-emoji">📧</p>
            <h1>Inbox complete</h1>
            <p className="result-subtitle">
              You cleared the inbox, tracked the important clues, and finished with a full run summary.
            </p>
          </div>

          <div className="email-summary-panel">
            <div className="email-summary-overview">
              <div className="email-summary-score">
                <p className="email-summary-label">Final score</p>
                <h2>{score} points</h2>
                <p>{totalFound} indicators found across {history.length} emails</p>
              </div>

              <div className="email-summary-metrics">
                <article className="email-summary-metric">
                  <span className="email-summary-metric-label">Accuracy</span>
                  <strong>{totalFound} found</strong>
                  <p>{totalWrong} wrong taps</p>
                </article>
                <article className="email-summary-metric">
                  <span className="email-summary-metric-label">Attack reads</span>
                  <strong>{attackHits}/{history.length}</strong>
                  <p>Correct technique picks</p>
                </article>
                <article className="email-summary-metric">
                  <span className="email-summary-metric-label">Run history</span>
                  <strong>{runs.length} saved</strong>
                  <p>{bestScore != null ? `Best score ${bestScore}` : 'First completed run'}</p>
                </article>
              </div>

              <p className="email-summary-note">
                {score >= 120
                  ? 'You caught enough suspicious text to clear the inbox.'
                  : 'You finished the inbox, but some suspicious text went unchecked.'}
              </p>
            </div>

            <div className="email-summary-recap">
              <h2>What happened in this run</h2>
              <div className="email-summary-list">
                {history.map((entry, index) => (
                  <article key={entry.scenario.id} className="email-summary-item">
                    <div className="email-summary-item-head">
                      <span className="avatar-small">{index + 1}</span>
                      <div>
                        <p className="dialogue-name">{entry.scenario.subject}</p>
                        <p className="dialogue-role">
                          {entry.found} found, {entry.wrong} wrong, {entry.score} pts
                        </p>
                      </div>
                    </div>
                    <p className="email-summary-item-meta">
                      Attack type: {entry.attackChoiceId ? (entry.attackCorrect ? 'Correct' : 'Off target') : 'Not chosen'}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <div className="action-row">
            <button type="button" className="secondary-button" onClick={onBack}>
              Back to game hub
            </button>
            <button type="button" className="cta-button" onClick={resetGame}>
              Play again
            </button>
          </div>
        </section>
      </main>
    )
  }

  return null
}
