// Invented sample inputs only. No React, storage, network or live operational data.
import { evaluate, ASSUMPTIONS as DESK_ASSUMPTIONS } from './supportOpsModel.js';

export const ASSUMPTIONS = { hoursPerPerson: 30, paidHours: 37.5, hourlyPay: 55, users: 6000, loadLimit: 0.9 };
export const HORIZONS = [{ id: 'week', name: 'This week', weeks: 1 }, { id: 'month', name: '4 weeks', weeks: 4 }, { id: 'quarter', name: 'Quarter', weeks: 13 }];
export const SERVICES = [
  { id: 'desk', name: 'Support desk', area: 'Support', owner: 'Support lead', people: 20 },
  { id: 'onsite', name: 'On-site room support', area: 'Support', owner: 'Room support lead', people: 11, items: 60, hours: 4, rework: 0.05 },
  { id: 'onboarding', name: 'Onboarding and training', area: 'Adoption', owner: 'Adoption lead', people: 10, items: 36, hours: 7, rework: 0.06 },
  { id: 'integrations', name: 'Integrations', area: 'Platform', owner: 'Platform lead', people: 12, items: 22, hours: 12, rework: 0.07 },
  { id: 'review', name: 'Report review', area: 'Quality', owner: 'Quality lead', people: 9, items: 150, hours: 1.4, rework: 0.04 },
];
export const SCENARIOS = [
  { id: 'normal', name: 'Normal quarter', supportScenario: 'steady', demand: {} },
  { id: 'release', name: 'New release', supportScenario: 'release', demand: { onboarding: 1.45, integrations: 1.12, review: 1.10 } },
];
export const LEVERS = [
  { id: 'hire', type: 'People', name: 'Hire three people', capacity: 90, firstWeek: 9, rampWeeks: 4, oneOff: 12000, monthly: 26813, owner: 'Services lead', dependency: 'Hiring approval and onboarding', evidence: 'Three people × 30 service hours; full effect in week 12.' },
  { id: 'borrow', type: 'People', name: 'Borrow one person from on-site support', capacity: 24, donor: 'onsite', donorCapacity: 30, firstWeek: 1, rampWeeks: 1, oneOff: 0, monthly: 0, owner: 'Room support lead', dependency: 'On-site cover remains at or below 90% load', evidence: '30 hours leave on-site support; 80% productivity adds 24 hours here.' },
  { id: 'train', type: 'Training', name: 'Train users in groups', demandRemoved: 0.12, firstWeek: 4, rampWeeks: 3, oneOff: 9000, monthly: 0, owner: 'Adoption lead', dependency: 'Group sessions and reusable training material', evidence: 'Sample assumption: 12% fewer onboarding hours at full effect.' },
  { id: 'automate', type: 'Tools and automation', name: 'Automate account setup', demandRemoved: 0.25, firstWeek: 6, rampWeeks: 3, oneOff: 30000, monthly: 1500, owner: 'Platform lead', dependency: 'Setup rules tested before use', evidence: 'Sample assumption: 25% fewer onboarding hours at full effect.' },
  { id: 'product', type: 'Product changes', name: 'Improve in-product setup', demandRemoved: 0.20, firstWeek: 8, rampWeeks: 2, oneOff: 22000, monthly: 0, owner: 'Product lead', dependency: 'Setup changes built and checked with users', evidence: 'Sample assumption: 20% fewer onboarding hours at full effect.' },
];
export const COMBINED_PLAN = ['borrow', 'train', 'automate'];
export const initialLeadershipState = () => ({ scenarioId: 'release', horizonId: 'quarter', selected: [], serviceId: 'onboarding' });
const sum = (xs, key) => xs.reduce((n, x) => n + x[key], 0);
export const effectAt = (lever, week) => Math.max(0, Math.min(1, (week - lever.firstWeek + 1) / lever.rampWeeks));

export function serviceInputs(scenarioId) {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) throw new Error('Unknown sample scenario');
  const desk = evaluate(scenario.supportScenario);
  return SERVICES.map((s) => {
    if (s.id === 'desk') {
      const capacity = sum(desk.queues, 'capacity');
      const demand = sum(desk.queues, 'demand');
      return { ...s, demand, capacity, load: demand / capacity, items: desk.tickets,
        rightFirstTime: 1 - desk.kpi.reopen,
        goodItems: desk.queues.reduce((n, q) => n + Math.min(1, q.capacity / q.demand) * q.tickets * (1 - q.reopen), 0),
        monthlyCost: desk.kpi.cost * DESK_ASSUMPTIONS.users,
        worstQueue: [...desk.queues].sort((a, b) => b.load - a.load)[0] };
    }
    const items = s.items * (scenario.demand[s.id] || 1);
    const demand = items * s.hours * (1 + s.rework);
    const capacity = s.people * ASSUMPTIONS.hoursPerPerson;
    return { ...s, items, demand, capacity, load: demand / capacity, rightFirstTime: 1 - s.rework,
      goodItems: Math.min(items, capacity / (s.hours * (1 + s.rework))) * (1 - s.rework),
      monthlyCost: s.people * ASSUMPTIONS.paidHours * ASSUMPTIONS.hourlyPay * 52 / 12 };
  });
}

export function simulate({ scenarioId = 'release', horizonId = 'quarter', selected = [] } = {}) {
  const horizon = HORIZONS.find((h) => h.id === horizonId);
  if (!horizon) throw new Error('Unknown sample horizon');
  const inputs = serviceInputs(scenarioId);
  const levers = LEVERS.filter((l) => selected.includes(l.id));
  const waiting = Object.fromEntries(inputs.map((s) => [s.id, 0]));
  const weeks = Array.from({ length: horizon.weeks }, (_, index) => {
    const week = index + 1;
    const services = inputs.map((s) => {
      let capacity = s.capacity;
      let multiplier = 1;
      for (const lever of levers) {
        const effect = effectAt(lever, week);
        if (s.id === 'onboarding') { capacity += (lever.capacity || 0) * effect; multiplier *= 1 - (lever.demandRemoved || 0) * effect; }
        if (s.id === lever.donor) capacity -= lever.donorCapacity * effect;
      }
      const demand = s.demand * multiplier;
      waiting[s.id] = Math.max(0, waiting[s.id] + demand - capacity);
      // Quality stays fixed as an explicit sample assumption; good output excludes reopened items.
      const goodItems = s.id === 'desk' ? s.goodItems : Math.min(s.items * multiplier, capacity / (s.hours * (1 + s.rework))) * s.rightFirstTime;
      return { ...s, demand, capacity, load: demand / capacity, waiting: waiting[s.id], goodItems };
    });
    return { week, services, waiting: sum(services, 'waiting'), demand: sum(services, 'demand'), capacity: sum(services, 'capacity') };
  });
  const last = weeks.at(-1);
  const totalCapacity = sum(weeks, 'capacity');
  const qualityWeight = weeks.flatMap((w) => w.services).reduce((n, s) => n + s.items, 0);
  const monthlyAdded = levers.reduce((n, l) => n + l.monthly * Math.max(0, horizon.weeks - l.firstWeek + 1) / horizon.weeks, 0);
  const oneOff = sum(levers, 'oneOff');
  const months = horizon.weeks * 12 / 52;
  const kpi = {
    demand: sum(weeks, 'demand') / horizon.weeks, capacity: totalCapacity / horizon.weeks,
    utilization: sum(weeks, 'demand') / totalCapacity,
    rightFirstTime: weeks.flatMap((w) => w.services).reduce((n, s) => n + s.items * s.rightFirstTime, 0) / qualityWeight,
    goodPerHour: weeks.reduce((n, w) => n + sum(w.services, 'goodItems'), 0) / totalCapacity,
    waiting: last.waiting,
    costPerUser: (sum(inputs, 'monthlyCost') + monthlyAdded + oneOff / months) / ASSUMPTIONS.users,
  };
  const hadWaiting = weeks.some((w) => w.waiting > 0);
  const clearWeek = hadWaiting ? weeks.find((w, i) => w.waiting === 0 && weeks.slice(0, i).some((earlier) => earlier.waiting > 0) && weeks.slice(i).every((later) => later.waiting === 0))?.week ?? null : 0;
  const warnings = last.services.filter((s) => s.load > ASSUMPTIONS.loadLimit && s.id !== 'onboarding').map((s) => `${s.name} is at ${Math.round(s.load * 100)}% load.`);
  return { horizon, weeks, services: last.services, kpi, clearWeek, warnings, cost: { oneOff, monthlyAdded } };
}

export function recommendations(options = {}) {
  const before = simulate({ ...options, selected: [] });
  return LEVERS.map((lever) => {
    const after = simulate({ ...options, selected: [lever.id] });
    return { ...lever, removed: before.kpi.waiting - after.kpi.waiting };
  }).sort((a, b) => b.removed - a.removed || a.oneOff - b.oneOff || a.firstWeek - b.firstWeek);
}

// Planning interpretation, not operational targets. Coverage uses the existing
// 90% limit and mathematical 100% capacity boundary. Other measures compare
// only with this scenario's no-change sample; they have no approved target.
export function coverageSignal(load) {
  return load > 1 ? { tone: 'bad', label: 'Needs attention', basis: 'Demand exceeds available capacity' }
    : load > ASSUMPTIONS.loadLimit ? { tone: 'warn', label: 'Watch', basis: 'Above the 90% planning limit' }
      : { tone: 'good', label: 'Good', basis: 'Within the 90% planning limit' };
}
export function referenceSignal(value, reference, higherIsBetter) {
  const difference = (value - reference) * (higherIsBetter ? 1 : -1);
  return difference < -1e-8 ? { tone: 'warn', label: 'Watch', basis: 'Worse than the no-change sample reference; no approved target' }
    : { tone: 'good', label: 'Reference met', basis: 'Meets the no-change sample reference; no approved target' };
}
export function projectedTrend(values, higherIsBetter) {
  const delta = values.at(-1) - values[0];
  const direction = values.length < 2 ? 'Single week' : Math.abs(delta) < 1e-8 ? 'Stable' : delta * (higherIsBetter ? 1 : -1) > 0 ? 'Improving' : 'Worsening';
  return { values, delta, direction };
}
export function leadershipContext(options = {}) {
  const after = simulate(options);
  const before = simulate({ ...options, selected: [] });
  const levers = LEVERS.filter((l) => (options.selected || []).includes(l.id));
  const monthlyBase = sum(before.services, 'monthlyCost');
  const points = after.weeks.map((week) => ({
    demand: week.demand, capacity: week.capacity, utilization: week.demand / week.capacity,
    rightFirstTime: week.services.reduce((n, s) => n + s.items * s.rightFirstTime, 0) / sum(week.services, 'items'),
    goodPerHour: sum(week.services, 'goodItems') / week.capacity,
    waiting: week.waiting,
    costPerUser: (monthlyBase + levers.reduce((n, l) => n + (week.week >= l.firstWeek ? l.monthly : 0), 0) + after.cost.oneOff / (after.horizon.weeks * 12 / 52)) / ASSUMPTIONS.users,
  }));
  const higher = new Set(['capacity', 'rightFirstTime', 'goodPerHour']);
  const signals = Object.fromEntries(['demand', 'capacity', 'utilization'].map((key) => [key, coverageSignal(after.kpi.utilization)]));
  signals.waiting = after.kpi.waiting > 1e-8 ? { tone: 'bad', label: 'Needs attention', basis: 'Waiting work remains at the end of this horizon' }
    : { tone: 'good', label: 'Good', basis: 'No waiting work remains at the end of this horizon' };
  for (const key of ['rightFirstTime', 'goodPerHour', 'costPerUser']) signals[key] = referenceSignal(after.kpi[key], before.kpi[key], higher.has(key));
  const trends = Object.fromEntries(Object.keys(after.kpi).map((key) => [key, projectedTrend(points.map((p) => p[key]), higher.has(key))]));
  const rows = Object.fromEntries(after.services.map((s) => [s.id, {
    load: coverageSignal(s.load), quality: referenceSignal(s.rightFirstTime, before.services.find((b) => b.id === s.id).rightFirstTime, true),
    trend: projectedTrend(after.weeks.map((w) => w.services.find((r) => r.id === s.id).load), false),
  }]));
  return { signals, trends, rows, period: after.horizon.weeks === 1 ? 'One projected week; no time comparison' : `Projected week 1 → ${after.horizon.weeks}` };
}

// Three views of the existing projection: weekly demand/capacity (flows) and
// waiting work at week end (balance), all in hours. No new sample inputs.
export function projectionSeries(result) {
  const series = [
    { id: 'demand', name: 'Demand', unit: 'h / week', values: result.weeks.map((w) => w.demand) },
    { id: 'capacity', name: 'Capacity', unit: 'h / week', values: result.weeks.map((w) => w.capacity) },
    { id: 'waiting', name: 'Waiting work', unit: 'h at week end', values: result.weeks.map((w) => w.waiting) },
  ];
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const step = 10 ** Math.floor(Math.log10(max)) / 2;
  return { series, maxHours: Math.ceil(max / step) * step, weeks: result.horizon.weeks };
}
