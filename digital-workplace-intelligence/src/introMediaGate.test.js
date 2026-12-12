import assert from 'node:assert/strict'
import test from 'node:test'
import { introMediaBuffered } from './introMediaGate.js'

const clip = (duration, end) => ({ duration, buffered: { length: end === null ? 0 : 1, end: () => end } })

test('intro waits for the complete local MP4 buffer before playback', () => {
  assert.equal(introMediaBuffered(clip(4.24, null)), false)
  assert.equal(introMediaBuffered(clip(4.24, 2.5)), false)
  assert.equal(introMediaBuffered(clip(4.24, 4.24)), true)
  assert.equal(introMediaBuffered(clip(Number.NaN, 4.24)), false)
})
