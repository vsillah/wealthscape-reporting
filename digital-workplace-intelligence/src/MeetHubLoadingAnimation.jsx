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

export default function MeetHubLoadingAnimation({ loop = true, onEnded }) {
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (loop || reducedMotion || !onEnded) return
    const timeout = window.setTimeout(onEnded, 4240)
    return () => window.clearTimeout(timeout)
  }, [loop, onEnded, reducedMotion])

  return <div className="meethub-loading-media" aria-hidden="true">
    <div className="joonta-loading-identity">
      <img src="/brand/meethub/mark-dark.svg" alt="" width="72" height="72" />
      <img src="/brand/meethub/wordmark-dark.svg" alt="" width="128" height="28" />
    </div>
  </div>
}
