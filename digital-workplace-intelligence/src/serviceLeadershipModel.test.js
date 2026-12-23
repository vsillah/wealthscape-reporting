import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASSUMPTIONS, COMBINED_PLAN, HORIZONS, LEVERS, SCENARIOS, effectAt, recommendations, serviceInputs, simulate } from './serviceLeadershipModel.js';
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
  const text = ['./views/ServiceLeadership.jsx', './serviceLeadershipModel.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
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

test('planning signals use the existing load limit and capacity boundary, while reference signals claim no target', async () => {
  const { coverageSignal, referenceSignal } = await import('./serviceLeadershipModel.js');
  for (const [load, label] of [[.9, 'Good'], [.90001, 'Watch'], [1, 'Watch'], [1.00001, 'Needs attention']]) assert.equal(coverageSignal(load).label, label);
  assert.equal(referenceSignal(1, 1, true).label, 'Reference met');
  assert.equal(referenceSignal(.9, 1, true).label, 'Watch');
  assert.equal(referenceSignal(1.1, 1, false).label, 'Watch');
  assert.match(referenceSignal(1, 1, true).basis, /no approved target/);
});
test('all seven headline and five row contexts derive deterministically from the selected weekly projection', async () => {
  const { leadershipContext } = await import('./serviceLeadershipModel.js');
  for (const scenarioId of ['normal', 'release']) for (const horizonId of ['week', 'month', 'quarter']) for (const selected of [[], COMBINED_PLAN]) {
    const options = { scenarioId, horizonId, selected }, result = simulate(options), context = leadershipContext(options);
    assert.deepEqual(context, leadershipContext(options));
    assert.equal(Object.keys(context.signals).length, 7);
    assert.equal(Object.keys(context.trends).length, 7);
    assert.equal(Object.keys(context.rows).length, 5);
    for (const [key, trend] of Object.entries(context.trends)) {
      assert.equal(trend.values.length, result.horizon.weeks);
      near(trend.delta, trend.values.at(-1) - trend.values[0]);
      assert.equal(trend.direction === 'Single week', horizonId === 'week');
      assert.ok(context.signals[key].basis.length > 10);
    }
    for (const s of result.services) {
      const r = context.rows[s.id];
      near(r.trend.values.at(-1), s.load);
      assert.equal(r.load.label, s.load > 1 ? 'Needs attention' : s.load > .9 ? 'Watch' : 'Good');
      assert.equal(r.quality.label, 'Reference met');
    }
  }
});
test('waiting worsens without action, improves with the quarter plan, and retains a shortfall over four weeks', async () => {
  const { leadershipContext } = await import('./serviceLeadershipModel.js');
  const baseline = leadershipContext({ scenarioId: 'release' });
  assert.equal(baseline.trends.waiting.direction, 'Worsening');
  assert.equal(baseline.signals.waiting.label, 'Needs attention');
  assert.equal(baseline.rows.onboarding.load.label, 'Needs attention');
  const quarter = leadershipContext({ selected: COMBINED_PLAN });
  assert.equal(quarter.trends.waiting.direction, 'Improving');
  assert.equal(quarter.signals.waiting.label, 'Good');
  assert.equal(quarter.rows.onboarding.trend.direction, 'Improving');
  assert.equal(quarter.rows.onboarding.load.label, 'Good');
  assert.equal(quarter.signals.costPerUser.label, 'Watch');
  assert.equal(leadershipContext({ horizonId: 'month', selected: COMBINED_PLAN }).signals.waiting.label, 'Needs attention');
  assert.equal(leadershipContext({ scenarioId: 'normal' }).trends.waiting.direction, 'Stable');
});

test('chart series use the existing weekly demand/capacity flows and waiting balance without new inputs', async () => {
  const { projectionSeries } = await import('./serviceLeadershipModel.js');
  for (const scenarioId of ['normal', 'release']) for (const horizonId of ['week', 'month', 'quarter']) for (const selected of [[], COMBINED_PLAN]) {
    const result = simulate({ scenarioId, horizonId, selected }), chart = projectionSeries(result);
    assert.deepEqual(chart, projectionSeries(result));
    assert.equal(chart.weeks, result.weeks.length);
    assert.deepEqual(chart.series.map((s) => s.id), ['demand', 'capacity', 'waiting']);
    for (const series of chart.series) {
      assert.equal(series.values.length, chart.weeks);
      assert.deepEqual(series.values, result.weeks.map((w) => w[series.id]));
      assert.ok(series.values.every((n) => Number.isFinite(n) && n >= 0 && n <= chart.maxHours));
    }
  }
});
test('the chart preserves the release backlog and quarter recovery instead of fabricating historical trends', async () => {
  const { projectionSeries } = await import('./serviceLeadershipModel.js');
  const before = projectionSeries(simulate());
  const after = projectionSeries(simulate({ selected: COMBINED_PLAN }));
  assert.equal(Math.round(before.series[2].values.at(-1)), 1135);
  assert.equal(after.series[2].values[10], 0);
  assert.equal(after.series[2].values.at(-1), 0);
  assert.equal(projectionSeries(simulate({ horizonId: 'week' })).series[0].values.length, 1);
});
