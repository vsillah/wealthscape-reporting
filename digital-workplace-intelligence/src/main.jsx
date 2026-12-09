import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react'
import { ConvexReactClient } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { api } from '../convex/_generated/api'
import './styles.css'
import DigitalWorkplacePrototype from './DigitalWorkplacePrototype'
import { AuthBoundaryStatus, SignedInInPersonAuth, SignedOutInPersonAuth } from './ConvexInPersonBoundary'
import { resolveInPersonClientMode } from './inPersonClientMode'
import FirstLoadIntro from './FirstLoadIntro'
import { markMeetHubIntroSeen, shouldShowMeetHubIntro } from './meetHubIntroGate'
import { useReducedMotion } from './MeetHubLoadingAnimation'

const mode = resolveInPersonClientMode({
  requested: new URLSearchParams(window.location.search).get('inPersonAuth') === 'convex',
  url: import.meta.env.VITE_CONVEX_URL,
  development: import.meta.env.DEV,
  productionOptIn: import.meta.env.PROD && import.meta.env.VITE_IN_PERSON_AUTH_MODE === 'production',
})
const convexClient = mode === 'convex-auth' ? new ConvexReactClient(import.meta.env.VITE_CONVEX_URL) : null
const introStorage = (() => { try { return window.localStorage } catch { return null } })()

function ConvexBoundary() {
  return <ConvexAuthProvider client={convexClient} api={{
    refreshSession: api.auth.refreshSession,
    signOut: api.auth.signOut,
    isAuthenticated: api.auth.isAuthenticated,
  }}>
    <AuthLoading><AuthBoundaryStatus state="loading" /></AuthLoading>
    <Unauthenticated><SignedOutInPersonAuth /></Unauthenticated>
    <Authenticated><SignedInInPersonAuth /></Authenticated>
  </ConvexAuthProvider>
}

function AppEntry() {
  const [showIntro, setShowIntro] = useState(() => shouldShowMeetHubIntro({ storage: introStorage, search: window.location.search }))
  const didShowIntro = useRef(showIntro)
  const [exiting, setExiting] = useState(false)
  const reducedMotion = useReducedMotion()
  const exitStarted = useRef(false)
  const exitTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(exitTimer.current), [])

  const finishIntro = useCallback(() => {
    if (exitStarted.current) return
    exitStarted.current = true
    markMeetHubIntroSeen(introStorage)
    setExiting(true)
    exitTimer.current = window.setTimeout(() => setShowIntro(false), reducedMotion ? 0 : 160)
  }, [reducedMotion])

  if (showIntro) return <FirstLoadIntro onComplete={finishIntro} exiting={exiting} />
  const content = mode === 'fixture' ? <DigitalWorkplacePrototype /> : mode === 'unconfigured'
    ? <AuthBoundaryStatus state="unconfigured" />
    : <ConvexBoundary />
  return didShowIntro.current ? <div className="meethub-app-enter">{content}</div> : content
}

// Vite re-evaluates this entry during HMR. Keep one React root for the page.
const root = import.meta.hot?.data.root ?? createRoot(document.getElementById('root'))
if (import.meta.hot) {
  import.meta.hot.data.root = root
  import.meta.hot.accept()
}

root.render(
  <StrictMode>
    <AppEntry />
  </StrictMode>,
)
