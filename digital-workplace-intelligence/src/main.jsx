import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react'
import { ConvexReactClient } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { api } from '../convex/_generated/api'
import './styles.css'
import DigitalWorkplacePrototype from './DigitalWorkplacePrototype'
import { resolveInPersonClientMode } from './inPersonClientMode'

const mode = resolveInPersonClientMode({
  requested: new URLSearchParams(window.location.search).get('inPersonAuth') === 'convex',
  url: import.meta.env.VITE_CONVEX_URL,
})
const convexClient = mode === 'convex-auth' ? new ConvexReactClient(import.meta.env.VITE_CONVEX_URL) : null

function ConvexBoundary() {
  return <ConvexAuthProvider client={convexClient} api={{
    refreshSession: api.auth.refreshSession,
    signOut: api.auth.signOut,
    isAuthenticated: api.auth.isAuthenticated,
  }}>
    <AuthLoading><p role="status">Checking Convex identity…</p></AuthLoading>
    <Unauthenticated><p role="status">Convex Auth is active, but this session is not signed in. Meeting data remains fixture-only.</p></Unauthenticated>
    <Authenticated><p role="status">Convex identity verified. Meeting data remains fixture-only; no provider or persistence writes are enabled.</p><DigitalWorkplacePrototype /></Authenticated>
  </ConvexAuthProvider>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {mode === 'fixture' ? <DigitalWorkplacePrototype /> : mode === 'unconfigured'
      ? <p role="alert">Convex Auth was requested but no development deployment URL is configured. The live boundary is unavailable.</p>
      : <ConvexBoundary />}
  </StrictMode>,
)
