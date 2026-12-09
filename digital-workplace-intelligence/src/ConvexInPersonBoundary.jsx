import { useEffect, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { useSignInWithUsernamePasskey } from './manualPasskeyHooks'
import { api } from '../convex/_generated/api'
import DigitalWorkplacePrototype from './DigitalWorkplacePrototype'

const AUTH_ERRORS = {
  WEBAUTHN_UNSUPPORTED: 'This browser does not support passkeys. Use a browser with WebAuthn support.',
  CEREMONY_ABORTED: 'The passkey request was cancelled or timed out. Try again.',
  NOT_ALLOWED: 'The passkey request was cancelled or timed out. Try again.',
  PASSKEY_ALREADY_REGISTERED: 'This device already has a passkey for this account. Switch to Sign in.',
  ALREADY_PENDING: 'A passkey request is already open.',
  OTHER_ERROR: 'The browser could not complete the passkey ceremony. Try Chrome or Safari on the exact production URL.',
}

export function authErrorMessage(error) {
  const code = error?.error
  if (code === 'OTHER_ERROR') {
    if (error?.cause?.code === 'ERROR_INVALID_RP_ID') return 'This passkey is bound to a different website address. Open the canonical production URL and try again.'
    if (error?.cause?.code === 'ERROR_AUTHENTICATOR_GENERAL_ERROR') return 'The browser or device could not create a passkey. Try Chrome or Safari on the exact production URL.'
    return AUTH_ERRORS.OTHER_ERROR
  }
  return AUTH_ERRORS[code] ?? (typeof code === 'string' ? `Passkey request failed (${code}). Try again.` : 'The passkey request failed. Try again.')
}

export function AuthBoundaryStatus({ state }) {
  const unavailable = state === 'unconfigured'
  return <main className="convex-auth-page">{unavailable
    ? <p className="card" role="alert">Convex Auth was requested, but the required deployment or opt-in configuration is unavailable. The live boundary is closed.</p>
    : <section className="card convex-auth-loading" role="status">
      <MeetHubLoadingAnimation />
      <p>Checking Convex identity…</p>
    </section>}
  </main>
}

function MeetHubLoadingAnimation() {
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [videoReady, setVideoReady] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!preference) return
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  const showVideo = !reducedMotion && !videoFailed
  return <div className="meethub-loading-media" aria-hidden="true">
    <div className={`meethub-loading-fallback${showVideo && videoReady ? ' is-hidden' : ''}`}>
      <img src="/brand/meethub/mark-dark.svg" alt="" width="72" height="72" />
    </div>
    {showVideo && <video className={`meethub-loading-video${videoReady ? ' is-ready' : ''}`}
      src="/brand/meethub/loading-higgsfield-magi2-20261209.mp4" muted autoPlay loop playsInline preload="auto"
      onCanPlay={() => setVideoReady(true)} onError={() => setVideoFailed(true)} />}
  </div>
}

export function SignedOutInPersonAuth() {
  const [username, setUsername] = useState('')
  const [entry, setEntry] = useState('sign-in')
  const [error, setError] = useState(null)
  const { signIn, pending } = useSignInWithUsernamePasskey(api.auth)

  async function submit(event) {
    event.preventDefault()
    setError(null)
    try {
      const result = await signIn({ username: username.trim() })
      if (result.status === 'error') setError(authErrorMessage(result.userError))
    } catch {
      setError('The passkey service is unavailable. Try again after checking the configured Convex connection.')
    }
  }

  return <main className="convex-auth-page">
    <section className="card convex-auth-card" aria-labelledby="convex-auth-title">
      <span className="tag src">Convex Auth opt-in · synthetic records</span>
      <h1 id="convex-auth-title">Project Meridian access</h1>
      <p>Use a username and a device passkey for this separate Convex workspace.</p>
      <div className="convex-auth-tabs" role="group" aria-label="Account entry">
        <button className="btn small" type="button" aria-pressed={entry === 'sign-in'} onClick={() => { setEntry('sign-in'); setError(null) }}>Sign in</button>
        <button className="btn small" type="button" aria-pressed={entry === 'enroll'} onClick={() => { setEntry('enroll'); setError(null) }}>Enroll a passkey</button>
      </div>
      <p className="muted">The passkey service checks the username: an existing name signs in; a new name starts enrollment.</p>
      <form onSubmit={submit} className="convex-auth-form">
        <label htmlFor="convex-username">Username</label>
        <input id="convex-username" className="input" type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required disabled={pending} />
        {error && <p className="convex-auth-error" role="alert">{error}</p>}
        <button className="btn primary" type="submit" disabled={pending || !username.trim()}>{pending ? 'Waiting for your passkey…' : entry === 'enroll' ? 'Continue to enrollment' : 'Continue to sign in'}</button>
      </form>
      <p className="muted">No room booking, invitation, provider call, report update, or registry import occurs here.</p>
    </section>
  </main>
}

export function SignedInInPersonAuth() {
  const profile = useQuery(api.inPersonRecords.getMySyntheticCase, {})
  const context = useQuery(api.inPersonRecords.readSyntheticCase, profile?.caseId ? { caseId: profile.caseId } : 'skip')
  const createCase = useMutation(api.inPersonRecords.createSyntheticCase)
  const stageAction = useMutation(api.inPersonRecords.stageSyntheticAction)
  const { signOut } = useAuthActions()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState(null)

  async function run(operation, successMessage) {
    setPending(true)
    setMessage(null)
    try {
      await operation()
      setMessage(successMessage)
    } catch {
      setMessage('The synthetic Convex record could not be updated. No external action was sent.')
    } finally {
      setPending(false)
    }
  }

  return <>
    <section className="convex-auth-banner" aria-label="Convex identity and synthetic records">
      <div className="convex-auth-banner-top">
        <div>
          <span className="tag src">Convex Auth · synthetic only</span>
          <h2>Signed-in profile</h2>
          <p>{profile === undefined ? 'Loading profile…' : profile?.username ?? 'Authenticated account'}</p>
        </div>
        <button className="btn small" type="button" disabled={pending} onClick={() => run(() => signOut(), 'Signed out')}>Sign out</button>
      </div>
      {profile && !profile.caseId && <div className="convex-auth-records">
        <p>No persisted synthetic case exists for this account.</p>
        <button className="btn primary small" type="button" disabled={pending} onClick={() => run(() => createCase({}), 'Synthetic Project Meridian case saved in the configured Convex deployment.')}>Create synthetic case</button>
      </div>}
      {profile?.caseId && context === undefined && <p role="status">Loading synthetic case…</p>}
      {context && <div className="convex-auth-records">
        <p><strong>{context.caseRecord.title}</strong> · {context.workspace.name} · {context.status} · source: {context.caseRecord.sourceKind}</p>
        <p className="muted">Meeting artifact: {context.artifact?.synthetic ? 'synthetic' : 'unavailable'} · {context.artifact?.sourceProvider ?? 'no provider source'} · {context.artifact?.mediaPath ?? 'no media path'}</p>
        <div className="convex-auth-actions">
          <button className="btn small" type="button" disabled={pending} onClick={() => run(() => stageAction({ caseId: profile.caseId, cueId: 'c1', actionKind: 'caseStep' }), 'Case-plan step staged in the configured Convex deployment; no report changed.')}>Stage case-plan step · cue 1</button>
          <button className="btn small" type="button" disabled={pending} onClick={() => run(() => stageAction({ caseId: profile.caseId, cueId: 'c3', actionKind: 'followUp' }), 'Follow-up draft staged in the configured Convex deployment; no invitation sent.')}>Stage follow-up draft · cue 3</button>
        </div>
        <p className="muted">{context.stagedActions.length} staged synthetic action{context.stagedActions.length === 1 ? '' : 's'} in this account.</p>
      </div>}
      {message && <p className="convex-auth-message" role="status">{message}</p>}
      <p className="muted">The meeting below remains the committed fixture experience. These controls only write synthetic records to the configured Convex deployment.</p>
    </section>
    <DigitalWorkplacePrototype />
  </>
}
