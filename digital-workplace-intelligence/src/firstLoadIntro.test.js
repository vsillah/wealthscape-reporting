import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { MEETHUB_INTRO_KEY, markMeetHubIntroSeen, shouldShowMeetHubIntro } from './meetHubIntroGate.js'

test('Joonta intro runs once per browser profile and replays only with the QA query', () => {
  const values = new Map()
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) }
  assert.match(MEETHUB_INTRO_KEY, /:v1$/)
  assert.equal(shouldShowMeetHubIntro({ storage, search: '' }), true)
  markMeetHubIntroSeen(storage)
  assert.equal(shouldShowMeetHubIntro({ storage, search: '' }), false)
  assert.equal(shouldShowMeetHubIntro({ storage, search: '?meethubIntro=replay' }), true)
  assert.equal(shouldShowMeetHubIntro({ storage, search: '?meethubIntro=other' }), false)
  assert.equal(shouldShowMeetHubIntro({ storage: null, search: '' }), true)
  assert.doesNotThrow(() => markMeetHubIntroSeen(null))
})

test('first-load intro includes a dismiss control and static fallback', async () => {
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { default: FirstLoadIntro } = await vite.ssrLoadModule('/src/FirstLoadIntro.jsx')
    const markup = renderToStaticMarkup(React.createElement(FirstLoadIntro, { onComplete: () => {} }))
    assert.match(markup, /Opening Joonta/)
    assert.match(markup, /Skip intro/)
    assert.match(markup, /loading-joonta-reveal-20261211\.mp4/)
    assert.match(markup, /wordmark-dark\.svg/)
    assert.match(markup, /mark-dark\.svg/)
    assert.doesNotMatch(markup, / loop=/)
    const exiting = renderToStaticMarkup(React.createElement(FirstLoadIntro, { onComplete: () => {}, exiting: true }))
    assert.match(exiting, /meethub-intro-page is-exiting/)
  } finally {
    await vite.close()
  }
})
