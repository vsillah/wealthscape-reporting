import { useCallback, useEffect, useRef, useState } from 'react'
import { introMediaBuffered } from './introMediaGate.js'

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!preference) return
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  return reducedMotion
}

export default function MeetHubLoadingAnimation({ loop = true, onEnded, onError }) {
  const reducedMotion = useReducedMotion()
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const playRequested = useRef(false)
  const failed = useRef(false)
  const stallTimer = useRef(null)
  const showVideo = !reducedMotion && !videoFailed
  const fail = useCallback(() => {
    if (failed.current) return
    failed.current = true
    window.clearTimeout(stallTimer.current)
    setVideoFailed(true)
    onError?.()
  }, [onError])

  useEffect(() => {
    if (loop || reducedMotion || videoFailed || playing) return undefined
    const timeout = window.setTimeout(fail, 12000)
    return () => window.clearTimeout(timeout)
  }, [loop, reducedMotion, videoFailed, playing, fail])
  useEffect(() => () => window.clearTimeout(stallTimer.current), [])

  const startWhenBuffered = (video) => {
    if (loop) { setVideoReady(true); return }
    if (playRequested.current || !introMediaBuffered(video)) return
    playRequested.current = true
    setVideoReady(true)
    video.play().catch(fail)
  }
  const onWaiting = () => {
    if (loop || !playing) return
    window.clearTimeout(stallTimer.current)
    stallTimer.current = window.setTimeout(fail, 8000)
  }
  const onPlaying = () => { window.clearTimeout(stallTimer.current); setPlaying(true) }

  return <div className="meethub-loading-media" aria-hidden="true">
    <div className={`meethub-loading-fallback${showVideo && videoReady ? ' is-hidden' : ''}`}>
      <img src="/brand/meethub/mark-dark.svg" alt="" width="72" height="72" />
      <img src="/brand/meethub/wordmark-dark.svg" alt="" width="128" height="28" />
    </div>
    {showVideo && <video className={`meethub-loading-video${videoReady ? ' is-ready' : ''}`}
      src="/brand/meethub/loading-joonta-reveal-20261211.mp4" muted autoPlay={loop} loop={loop} playsInline preload="auto"
      onCanPlay={(event) => startWhenBuffered(event.currentTarget)} onProgress={(event) => startWhenBuffered(event.currentTarget)}
      onPlaying={onPlaying} onWaiting={onWaiting} onEnded={() => { window.clearTimeout(stallTimer.current); onEnded?.() }} onError={fail} />}
  </div>
}
