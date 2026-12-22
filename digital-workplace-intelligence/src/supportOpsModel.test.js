import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ACTIONS, LIMITS, QUEUES, SCENARIOS, availableStaff, evaluate, overLimit, rebalance, recommended } from './supportOpsModel.js'
import { routeFromHash } from './navigation.js'

const total = (staff) => Object.values(staff).reduce((a, b) => a + b, 0)
const over = (result) => Object.keys(result.kpi).filter((k) => k in LIMITS && overLimit(k, result.kpi[k]))

test('the workspace has its own route', () => {
  assert.equal(routeFromHash('#supportops').view, 'supportops')
})

test('a normal week is inside every limit, and every other scenario needs a decision', () => {
  for (const s of SCENARIOS) assert.equal(over(evaluate(s.id)).length > 0, s.id !== 'steady', s.id)
})

test('each recommended plan clears every limit without overloading a queue', () => {
  for (const s of SCENARIOS) {
    const plan = recommended(s.id)
    const result = evaluate(s.id, plan.staff, plan.actions)
    assert.deepEqual(over(result), [], s.id)
    assert.ok(result.queues.every((q) => q.load <= LIMITS.load), s.id)
    assert.ok(plan.actions.every((a) => s.actions.includes(a) && ACTIONS[a]), s.id)
  }
})

test('balancing keeps headcount and never costs users time', () => {
  for (const s of SCENARIOS) {
    const start = availableStaff(s.id)
    const staff = rebalance(s.id)
    assert.equal(total(staff), total(start), s.id)
    assert.ok(QUEUES.every((q) => staff[q.id] >= 1), s.id)
    assert.ok(evaluate(s.id, staff).kpi.timeLost <= evaluate(s.id).kpi.timeLost, s.id)
  }
})

test('the assistant scenario shows automation rising while service gets worse', () => {
  const normal = evaluate('steady').kpi
  const misses = evaluate('assistant').kpi
  assert.ok(misses.auto > normal.auto)
  assert.ok(misses.reopen > LIMITS.reopen)
  assert.ok(misses.csat < normal.csat)
})

test('extra load slows a queue and borrowed people add less than specialists', () => {
  const staff = availableStaff('steady')
  const fewer = evaluate('steady', { ...staff, notes: staff.notes - 1 }).queues.find((q) => q.id === 'notes')
  const same = evaluate('steady').queues.find((q) => q.id === 'notes')
  const more = evaluate('steady', { ...staff, notes: staff.notes + 1 }).queues.find((q) => q.id === 'notes')
  assert.ok(fewer.resolve > same.resolve)
  assert.ok(more.capacity - same.capacity < same.capacity - fewer.capacity)
})

test('the workspace labels its data as a sample and names no employer or client', () => {
  const text = ['./views/SupportOps.jsx', './supportOpsModel.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n')
  assert.match(text, /<Label>Sample data<\/Label>/)
  assert.doesNotMatch(text, /BCG|Fidelity|Wealthscape/i)
})
