import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AREAS, ASSUMPTIONS, COMBINED_PLAN, HORIZONS, LAST_WEEK, LEVERS, LINKS, REGIONS, REGION_USERS, SCENARIOS, SERVICES, byRegion, demandRange, effectAt, inputBasis, recommendations, regionShare, relationships, serviceInputs, simulate, suggestPlan } from './serviceLeadershipModel.js';
import { evaluate, ASSUMPTIONS as DESK } from './supportOpsModel.js';
import { routeFromHash } from './navigation.js';
const row = (result, id) => result.services.find((s) => s.id === id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);

test('support desk totals equal the existing model in both matching scenarios', () => {
  for (const scenario of SCENARIOS) {
    const desk = evaluate(scenario.supportScenario);
    const actual = row(simulate({ scenarioId: scenario.id }), 'desk');
    near(actual.demand, desk.queues.reduce((n, q) => n + q.demand, 0));
    near(actual.capacity, desk.queues.reduce((n, q) => n + q.capacity, 0));
    near(actual.rightFirstTime, 1 - desk.kpi.reopen);
    near(actual.monthlyCost, desk.kpi.cost * DESK.users);
    assert.equal(actual.items, desk.tickets);
    if (scenario.id === 'release') { assert.equal(Math.round(actual.load * 100), 83); assert.equal(Math.round(actual.worstQueue.load * 100), 133); }
  }
});
test('simulation is deterministic and leaves inputs and selections unchanged', () => {
  const options = { scenarioId: 'release', horizonId: 'quarter', selected: [...COMBINED_PLAN] };
  const original = structuredClone(options);
  assert.deepEqual(simulate(options), simulate(options));
  assert.deepEqual(options, original);
  assert.deepEqual(serviceInputs('release'), serviceInputs('release'));
  assert.deepEqual(simulate({ selected: ['borrow', 'borrow'] }), simulate({ selected: ['borrow'] }));
});
test('normal quarter has no service above 90%; release has only onboarding', () => {
  for (const horizon of HORIZONS) {
    assert.deepEqual(simulate({ scenarioId: 'normal', horizonId: horizon.id }).services.filter((s) => s.load > ASSUMPTIONS.loadLimit).map((s) => s.id), []);
    assert.deepEqual(simulate({ scenarioId: 'release', horizonId: horizon.id }).services.filter((s) => s.load > ASSUMPTIONS.loadLimit).map((s) => s.id), ['onboarding']);
  }
});
test('each lever has no effect before its first week and ramps evenly to full effect', () => {
  const before = simulate();
  for (const lever of LEVERS) {
    const after = simulate({ selected: [lever.id] });
    assert.deepEqual(after.weeks.slice(0, lever.firstWeek - 1), before.weeks.slice(0, lever.firstWeek - 1));
    near(effectAt(lever, lever.firstWeek), 1 / lever.rampWeeks);
    near(effectAt(lever, lever.firstWeek + lever.rampWeeks - 1), 1);
    near(effectAt(lever, lever.firstWeek - 1), 0);
  }
});
test('borrowing deducts all donor hours and adds only productive hours to onboarding', () => {
  const before = simulate(); const after = simulate({ selected: ['borrow'] });
  near(row(before, 'onsite').capacity - row(after, 'onsite').capacity, 30);
  near(row(after, 'onboarding').capacity - row(before, 'onboarding').capacity, 24);
  near(row(after, 'onsite').load, .84);
});
test('the combined plan clears in week 11 without overloading another service', () => {
  const after = simulate({ selected: COMBINED_PLAN });
  assert.equal(after.kpi.waiting, 0);
  assert.equal(after.clearWeek, 11);
  assert.ok(after.services.every((s) => s.load <= ASSUMPTIONS.loadLimit));
  assert.deepEqual(after.warnings, []);
  near(row(after, 'onboarding').load, .7889933333333334);
  assert.equal(after.cost.oneOff, 39000);
});
test('ranking changes from borrowing at four weeks to automation in a quarter', () => {
  assert.equal(recommendations({ horizonId: 'month' })[0].id, 'borrow');
  assert.equal(recommendations({ horizonId: 'quarter' })[0].id, 'automate');
  assert.equal(recommendations({ scenarioId: 'normal' }).every((r) => r.removed === 0), true);
});
test('new view and model label sample data and name no employer or client', () => {
  const text = ['./views/ServiceLeadership.jsx', './views/LeadershipControls.jsx', './views/ServiceLinks.jsx', './views/ServiceTrend.jsx', './regionShapes.js', './serviceLeadershipModel.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.match(text, /<Label>Sample data<\/Label>/);
  assert.doesNotMatch(text, /BCG|Fidelity|Wealthscape/i);
  assert.doesNotMatch(text, /fetch\(|localStorage|sessionStorage|https?:\/\//);
  assert.equal(routeFromHash('#leadership').view, 'leadership');
});
test('waiting work and individual lever outcomes match the checked example', () => {
  const expected = { hire: 820, borrow: 823, train: 717, automate: 457, product: 709 };
  assert.equal(Math.round(simulate().kpi.waiting), 1135);
  for (const [id, waiting] of Object.entries(expected)) assert.equal(Math.round(simulate({ selected: [id] }).kpi.waiting), waiting);
});
test('all horizons expose finite quality and cost measures; shorter horizons spread upfront costs', () => {
  for (const scenario of SCENARIOS) for (const horizon of HORIZONS) {
    const result = simulate({ scenarioId: scenario.id, horizonId: horizon.id, selected: COMBINED_PLAN });
    assert.ok(Object.values(result.kpi).every(Number.isFinite));
    assert.ok(result.kpi.rightFirstTime > 0 && result.kpi.rightFirstTime <= 1);
    assert.ok(result.kpi.goodPerHour > 0);
    assert.ok(result.weeks.every((w) => w.services.every((s) => s.waiting >= 0)));
  }
  assert.ok(simulate({ horizonId: 'month', selected: ['product'] }).kpi.costPerUser > simulate({ selected: ['product'] }).kpi.costPerUser);
});

test('the suggested plan leaves the least waiting work, then costs least, for each horizon', () => {
  assert.deepEqual(suggestPlan({ horizonId: 'week' }).selected, ['borrow']);
  assert.deepEqual(suggestPlan({ horizonId: 'month' }).selected, ['borrow', 'train']);
  const quarter = suggestPlan({ horizonId: 'quarter' });
  assert.deepEqual(quarter.selected, COMBINED_PLAN);
  assert.equal(quarter.clearWeek, 11);
  for (const horizon of HORIZONS) {
    assert.deepEqual(suggestPlan({ scenarioId: 'normal', horizonId: horizon.id }).selected, []);
    assert.deepEqual(suggestPlan({ horizonId: horizon.id }).warnings, []);
  }
});
test('the desk row carries the same queues as Support operations', () => {
  for (const scenario of SCENARIOS) assert.deepEqual(row(simulate({ scenarioId: scenario.id }), 'desk').queues, evaluate(scenario.supportScenario).queues);
});

test('regions add up to the whole for people, work, capacity, cost and users', () => {
  assert.equal(REGIONS.reduce((n, r) => n + REGION_USERS[r.id], 0), ASSUMPTIONS.users);
  for (const s of SERVICES) assert.equal(REGIONS.reduce((n, r) => n + s.regionPeople[r.id], 0), s.people);
  for (const scenario of SCENARIOS) {
    for (const s of SERVICES) near(REGIONS.reduce((n, r) => n + regionShare(s, scenario, r.id).demand, 0), 1);
    for (const selected of [[], COMBINED_PLAN]) {
      const whole = simulate({ scenarioId: scenario.id, selected });
      const parts = REGIONS.map((r) => simulate({ scenarioId: scenario.id, selected, regionId: r.id }));
      for (const key of ['demand', 'capacity']) near(parts.reduce((n, p) => n + p.kpi[key], 0), whole.kpi[key]);
      near(parts.reduce((n, p, i) => n + p.kpi.costPerUser * REGION_USERS[REGIONS[i].id], 0), whole.kpi.costPerUser * ASSUMPTIONS.users);
    }
  }
});
test('service areas add up to the whole, and only the area that holds onboarding pays for changes', () => {
  const whole = simulate({ selected: COMBINED_PLAN });
  const parts = AREAS.map((areaId) => simulate({ selected: COMBINED_PLAN, areaId }));
  for (const key of ['demand', 'capacity', 'waiting', 'costPerUser']) near(parts.reduce((n, p) => n + p.kpi[key], 0), whole.kpi[key]);
  assert.equal(simulate({ selected: COMBINED_PLAN, areaId: 'Platform' }).cost.oneOff, 0);
  assert.throws(() => simulate({ areaId: 'Nowhere' }));
  assert.throws(() => simulate({ regionId: 'nowhere' }));
});
test('a region standing alone can stay behind when the pooled plan clears', () => {
  const rows = byRegion({ serviceId: 'onboarding', selected: COMBINED_PLAN });
  assert.equal(simulate({ selected: COMBINED_PLAN }).kpi.waiting, 0);
  assert.deepEqual(rows.map((r) => Math.round(r.waiting)), [0, 0, 123]);
  assert.equal(Math.round(rows[2].load * 100), 95);
});
test('no region is over the limit in a normal quarter', () => {
  for (const s of SERVICES) for (const r of byRegion({ scenarioId: 'normal', serviceId: s.id })) assert.ok(r.load <= ASSUMPTIONS.loadLimit, `${s.id} ${r.id}`);
});
test('the demand range shows which answers would flip', () => {
  const holds = Object.fromEntries(SERVICES.map((s) => [s.id, demandRange({ serviceId: s.id }).holds]));
  assert.deepEqual(holds, { desk: false, onsite: true, onboarding: true, integrations: false, review: false });
  const { low, high } = demandRange({ serviceId: 'onboarding' });
  assert.deepEqual([low.load, high.load].map((n) => Math.round(n * 100)), [116, 142]);
});
test('no input claims to be measured, and each names what a pilot would measure', () => {
  for (const s of serviceInputs('release')) for (const input of inputBasis(s)) {
    assert.doesNotMatch(input.basis, /measured/i);
    assert.ok(input.pilot);
  }
});

test('a chosen range matches the preset that covers the same weeks', () => {
  for (const horizon of HORIZONS) for (const selected of [[], COMBINED_PLAN]) {
    const preset = simulate({ horizonId: horizon.id, selected });
    const chosen = simulate({ horizonId: 'custom', range: { from: 1, to: horizon.weeks }, selected });
    for (const key of ['weeks', 'services', 'kpi', 'clearWeek', 'warnings', 'cost']) assert.deepEqual(chosen[key], preset[key]);
  }
});
test('a range that starts later is a window on the same run, with waiting work carried in', () => {
  const quarter = simulate({ selected: COMBINED_PLAN });
  const later = simulate({ selected: COMBINED_PLAN, horizonId: 'custom', range: { from: 5, to: 9 } });
  assert.deepEqual(later.weeks, quarter.weeks.slice(4, 9));
  assert.ok(later.weeks[0].waiting > 0);
  near(later.kpi.demand, quarter.weeks.slice(4, 9).reduce((n, w) => n + w.demand, 0) / 5);
  const end = simulate({ selected: COMBINED_PLAN, horizonId: 'custom', range: { from: 12, to: 13 } });
  assert.equal(end.clearWeek, 11);
  assert.ok(Object.values(end.kpi).every(Number.isFinite));
  // Automation runs in every week shown, so its full monthly cost counts.
  assert.equal(Math.round(end.cost.monthlyAdded), 1500);
});
test('the suggested plan follows the last week and ignores the first', () => {
  for (let to = 1; to <= LAST_WEEK; to += 1) {
    const plan = suggestPlan({ horizonId: 'custom', range: { from: 1, to } });
    assert.deepEqual(plan.warnings, []);
    assert.deepEqual(suggestPlan({ horizonId: 'custom', range: { from: to, to } }), plan);
  }
  assert.deepEqual(suggestPlan({ horizonId: 'custom', range: { from: 6, to: LAST_WEEK } }), suggestPlan());
});
test('a range outside the quarter, or back to front, is refused', () => {
  for (const range of [undefined, { from: 0, to: 4 }, { from: 5, to: 4 }, { from: 1, to: LAST_WEEK + 1 }, { from: 1.5, to: 3 }]) assert.throws(() => simulate({ horizonId: 'custom', range }));
});
test('links join real services, connect all five, and only the shared team moves hours', () => {
  const ids = SERVICES.map((s) => s.id);
  for (const link of LINKS) { assert.ok(ids.includes(link.from) && ids.includes(link.to) && link.from !== link.to); assert.ok(link.why); }
  for (const id of ids) assert.ok(LINKS.some((l) => l.from === id || l.to === id));
  assert.deepEqual(LINKS.filter((l) => l.modeled).map((l) => [l.from, l.to]), [['onsite', 'onboarding']]);
  const before = simulate();
  for (const lever of LEVERS) for (const s of simulate({ selected: [lever.id] }).services) {
    if (s.id !== 'onboarding' && s.id !== lever.donor) assert.deepEqual(s, row(before, s.id));
  }
});
test('relationships show the hours a neighbor can take before its limit', () => {
  const result = simulate({ selected: COMBINED_PLAN });
  const { reliesOn, affects } = relationships(result, 'onboarding');
  assert.deepEqual(reliesOn.map((l) => l.other), ['integrations', 'onsite', 'review']);
  assert.deepEqual(affects.map((l) => l.other), ['desk']);
  const desk = row(result, 'desk');
  near(affects[0].room, desk.capacity * ASSUMPTIONS.loadLimit - desk.demand);
  assert.ok(relationships(simulate(), 'desk').reliesOn[0].room < 0);
});
