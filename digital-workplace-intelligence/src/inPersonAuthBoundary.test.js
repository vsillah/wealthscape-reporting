import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('opt-in Auth boundary exposes loading, unconfigured, and useful passkey error states', async () => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { AuthBoundaryStatus, authErrorMessage } = await vite.ssrLoadModule('/src/ConvexInPersonBoundary.jsx')
    const { manualPasskeyCeremonies, foldManualPasskeyError } = await vite.ssrLoadModule('/src/manualPasskeyHooks.js')
    const loading = renderToStaticMarkup(React.createElement(AuthBoundaryStatus, { state: 'loading' }))
    const unconfigured = renderToStaticMarkup(React.createElement(AuthBoundaryStatus, { state: 'unconfigured' }))
    assert.match(loading, /role="status"/)
    assert.match(loading, /Checking Convex identity/)
    assert.match(loading, /loading-joonta-reveal-20261211\.mp4/)
    assert.match(loading, /wordmark-dark\.svg/)
    assert.match(loading, /muted="" autoPlay="" loop="" playsInline=""/)
    assert.match(loading, /mark-dark\.svg/)
    assert.match(unconfigured, /role="alert"/)
    assert.match(unconfigured, /required deployment or opt-in configuration is unavailable/)
    assert.doesNotMatch(unconfigured, /loading-joonta-reveal/)
    assert.match(authErrorMessage({ error: 'WEBAUTHN_UNSUPPORTED' }), /does not support passkeys/)
    assert.match(authErrorMessage({ error: 'NOT_ALLOWED' }), /cancelled or timed out/)
    assert.match(authErrorMessage({ error: 'CEREMONY_ABORTED' }), /cancelled or timed out/)
    assert.match(authErrorMessage({ error: 'PASSKEY_ALREADY_REGISTERED' }), /already has a passkey/)
    assert.match(authErrorMessage({ error: 'OTHER_ERROR', cause: { code: 'ERROR_INVALID_RP_ID' } }), /different website address/)
    assert.match(authErrorMessage({ error: 'OTHER_ERROR', cause: { code: 'ERROR_AUTHENTICATOR_GENERAL_ERROR' } }), /could not create a passkey/)
    assert.deepEqual(foldManualPasskeyError({ name: 'NotAllowedError' }), { error: 'CEREMONY_ABORTED' })
    assert.deepEqual(foldManualPasskeyError({ name: 'InvalidStateError' }), { error: 'PASSKEY_ALREADY_REGISTERED' })
    assert.equal(Object.hasOwn(manualPasskeyCeremonies, 'autofill'), false)
    assert.equal(manualPasskeyCeremonies.isSupported(), false)
  } finally {
    await vite.close()
  }
})
