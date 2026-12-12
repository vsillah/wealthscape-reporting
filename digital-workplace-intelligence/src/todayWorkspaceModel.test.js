import test from 'node:test'
import assert from 'node:assert/strict'
import { GROUPS, TOOLS } from './data.js'
import { dayStatus, EMPTY_DAY } from './journey.js'
import { todayWorkspaceState } from './todayWorkspaceModel.js'

test('Today projects only fixture work and handoff state for every work pattern', () => {
  for (const group of GROUPS) {
    const day = todayWorkspaceState(dayStatus(group.id, EMPTY_DAY), EMPTY_DAY)
    assert.equal(day.group.id, group.id)
    assert.equal(day.steps.length, 8)
    assert.equal(day.open.length, day.pathCount - 1)
    assert.equal(day.next.id, day.open[0].id)
    assert.equal(day.handoffs.length, 0)
    assert.equal(day.started, false)
    assert.deepEqual(Object.keys(day.steps[0]).sort(),
      ['done', 'id', 'label', 'on', 'result', 'short', 'state', 'view', 'when'].sort())
    for (const key of ['friction', 'lostNow', 'lostBase', 'active', 'outcomes', 'wave']) {
      assert.equal(Object.hasOwn(day, key), false, `${group.id} exposes ${key}`)
    }
  }
})

test('Today updates the next task and handoff after a local confirmation', () => {
  const fixture = {
    confirmed: ['plan'],
    tools: { handoff: { role: 'Project leader', made: true, done: TOOLS.handoff.tasks['Project leader'] } },
    closed: false,
  }
  const day = todayWorkspaceState(dayStatus('conveners', fixture), fixture)
  assert.equal(day.doneCount, 2)
  assert.equal(day.started, true)
  assert.equal(day.next.id, 'setup')
  assert.equal(day.steps.find((step) => step.id === 'plan').state, 'done')
  assert.deepEqual(day.handoffs.map(({ id, label }) => [id, label]), [['do', 'Do']])
  assert.match(day.handoffs[0].text, /Project leader briefed/)
})
