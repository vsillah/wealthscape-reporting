import { useEffect, useLayoutEffect } from 'react'
import MeetHubLoadingAnimation, { useReducedMotion } from './MeetHubLoadingAnimation'

export default function FirstLoadIntro({ onComplete, exiting = false }) {
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    try {
      const theme = window.localStorage.getItem('atv-theme')
      if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme)
      else document.documentElement.removeAttribute('data-theme')
    } catch { /* Keep the system theme if local storage is unavailable. */ }
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(onComplete, reducedMotion ? 900 : 5500)
    return () => window.clearTimeout(timeout)
  }, [onComplete, reducedMotion])

  return <main className={`meethub-intro-page${exiting ? ' is-exiting' : ''}`}>
    <section className="card meethub-intro-card" aria-label="Joonta introduction">
      <MeetHubLoadingAnimation loop={false} onEnded={onComplete} />
      <p role="status">Opening Joonta…</p>
      <button className="btn small" type="button" onClick={onComplete}>Skip intro</button>
    </section>
  </main>
}
