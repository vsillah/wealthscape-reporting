import test from 'node:test'
import assert from 'node:assert/strict'
import { DEMO_STAGES, demoRequested } from './guidedDemo.js'
import { routeFromHash } from './navigation.js'
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES } from './meetingArtifact.js'
import { RELATIONSHIP_CONTEXT, TOOLS } from './data.js'

test('guided demo stages open existing synthetic workspace routes in sequence', () => {
  assert.deepEqual(DEMO_STAGES.map((stage) => stage.id), ['prepare', 'meet', 'report', 'next'])
  for (const stage of DEMO_STAGES) {
    assert.equal(routeFromHash(`#${stage.view}`).view, stage.view)
    assert.match(stage.target, /^\.[a-z-]+$/)
  }
  assert.ok(TOOLS.rooms.list.some((room) => RELATIONSHIP_CONTEXT.nextMeeting.detail.includes(room.name)))
  assert.ok(IN_PERSON_JOURNEY.video.startsWith('/assets/meeting/'))
  assert.ok(MEETING_CUES.some((cue) => cue.action === 'caseStep'))
  assert.match(MEETING_ACTIONS.caseStep.title, /decision brief/i)
})

test('demo query is explicit and does not force returning visitors into the flow', () => {
  assert.equal(demoRequested('?demo=1'), true)
  assert.equal(demoRequested('?welcome=1'), false)
  assert.equal(demoRequested(''), false)
})
