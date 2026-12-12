import assert from 'node:assert/strict'
import test from 'node:test'
import { JOONTA_WELCOME_KEY, markWelcomeSeen, shouldShowWelcome, validateWalkthroughDraft } from './welcomeGate.js'

test('welcome runs on the first default fixture visit, persists skip, and can be revisited', () => {
  const values = new Map()
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) }
  assert.equal(shouldShowWelcome({ storage, hash: '#today' }), true)
  markWelcomeSeen(storage)
  assert.equal(values.get(JOONTA_WELCOME_KEY), 'done')
  assert.equal(shouldShowWelcome({ storage, hash: '#today' }), false)
  assert.equal(shouldShowWelcome({ storage, search: '?welcome=1', hash: '#today' }), true)
  assert.equal(shouldShowWelcome({ storage: null, hash: '#caseplan' }), false)
  assert.doesNotThrow(() => markWelcomeSeen(null))
})

test('walkthrough preview requires each field and explicit consent', () => {
  const groups = ['conveners', 'caseteams']
  const draft = { email: '', context: '', useCase: '', readiness: '', consent: false }
  for (const [field, value] of [['email', 'synthetic@example.test'], ['context', 'conveners'], ['useCase', 'Carry decisions into a case plan'], ['readiness', 'pilot'], ['consent', true]]) {
    assert.equal(validateWalkthroughDraft(draft, groups)?.[0], field)
    draft[field] = value
  }
  assert.equal(validateWalkthroughDraft(draft, groups), null)
  assert.equal(validateWalkthroughDraft({ ...draft, context: 'unknown' }, groups)?.[0], 'context')
  assert.equal(validateWalkthroughDraft({ ...draft, useCase: 'x'.repeat(241) }, groups)?.[0], 'useCase')
})
