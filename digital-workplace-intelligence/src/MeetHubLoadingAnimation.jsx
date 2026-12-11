import { useEffect, useState } from 'react'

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
  const showVideo = !reducedMotion && !videoFailed

  return <div className="meethub-loading-media" aria-hidden="true">
    <div className={`meethub-loading-fallback${showVideo && videoReady ? ' is-hidden' : ''}`}>
      <img src="/brand/meethub/mark-dark.svg" alt="" width="72" height="72" />
      <img src="/brand/meethub/wordmark-dark.svg" alt="" width="128" height="28" />
    </div>
    {showVideo && <>
      <video className={`meethub-loading-video${videoReady ? ' is-ready' : ''}`}
        src="/brand/meethub/loading-joonta-symbol-20261210.mp4" muted autoPlay loop={loop} playsInline preload="auto"
        onCanPlay={() => setVideoReady(true)} onEnded={onEnded} onError={() => { setVideoFailed(true); onError?.() }} />
      {videoReady && <img className="joonta-loading-wordmark" src="/brand/meethub/wordmark-dark.svg" alt="" width="128" height="28" />}
    </>}
  </div>
}
