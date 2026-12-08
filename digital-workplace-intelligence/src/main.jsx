import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react'
import { ConvexReactClient } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { api } from '../convex/_generated/api'
import './styles.css'
import DigitalWorkplacePrototype from './DigitalWorkplacePrototype'
import { AuthBoundaryStatus, SignedInInPersonAuth, SignedOutInPersonAuth } from './ConvexInPersonBoundary'
import { resolveInPersonClientMode } from './inPersonClientMode'

const mode = resolveInPersonClientMode({
  requested: new URLSearchParams(window.location.search).get('inPersonAuth') === 'convex',
  url: import.meta.env.VITE_CONVEX_URL,
  development: import.meta.env.DEV,
  productionOptIn: import.meta.env.PROD && import.meta.env.VITE_IN_PERSON_AUTH_MODE === 'production',
})
const convexClient = mode === 'convex-auth' ? new ConvexReactClient(import.meta.env.VITE_CONVEX_URL) : null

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

// Vite re-evaluates this entry during HMR. Keep one React root for the page.
const root = import.meta.hot?.data.root ?? createRoot(document.getElementById('root'))
if (import.meta.hot) {
  import.meta.hot.data.root = root
  import.meta.hot.accept()
}

root.render(
  <StrictMode>
    {mode === 'fixture' ? <DigitalWorkplacePrototype /> : mode === 'unconfigured'
      ? <AuthBoundaryStatus state="unconfigured" />
      : <ConvexBoundary />}
  </StrictMode>,
)
