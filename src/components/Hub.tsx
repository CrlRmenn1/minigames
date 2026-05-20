interface HubProps {
  legacyMode: boolean
  onPlayPersona: () => void
  onPlayEmail: () => void
}

export function Hub({ legacyMode, onPlayPersona, onPlayEmail }: HubProps) {
  return (
    <main className="app-shell hub-shell">
      <section className="hero-panel">
        {legacyMode && (
          <div className="legacy-banner" role="status">
            Legacy mode is on for older Safari devices.
          </div>
        )}
        <div className="hero-content">
          <p className="eyebrow">Cybersecurity Booth Games</p>
          <h1>Pick a mini-game</h1>
          <p className="hero-copy">
            Train people to spot scams by comparing people, reading emails, and catching social engineering cues before they do damage.
          </p>
          <div className="hero-metrics">
            <div className="metric-card">
              <span className="metric-label">Mode</span>
              <strong>Fast booth play</strong>
            </div>
            <div className="metric-card">
              <span className="metric-label">Goal</span>
              <strong>Spot the trick</strong>
            </div>
            <div className="metric-card">
              <span className="metric-label">Style</span>
              <strong>Short, replayable rounds</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="mode-grid">
        <article className="mode-card persona-mode">
          <p className="mode-tag">Game 1</p>
          <h2>Trustworthy Persona Challenge</h2>
          <p>
            Choose the real person, watch the others try to persuade you, and keep the legitimate contact in your trusted zone.
          </p>
          <ul className="mode-points">
            <li>Pick one person to trust</li>
            <li>Use two switches only</li>
            <li>Reveal the real role at the end</li>
          </ul>
          <button type="button" className="cta-button" onClick={onPlayPersona}>
            Play persona game
          </button>
        </article>

        <article className="mode-card email-mode">
          <p className="mode-tag">Game 2</p>
          <h2>Phishing Email Hunt</h2>
          <p>
            Inspect five Gmail-style emails, click the suspicious text, and build your score across the whole inbox.
          </p>
          <ul className="mode-points">
            <li>Signals stay hidden in the body</li>
            <li>Each email gets harder</li>
            <li>Local best score is remembered</li>
          </ul>
          <button type="button" className="cta-button" onClick={onPlayEmail}>
            Open phishing email
          </button>
        </article>
      </div>
    </main>
  )
}
