// Invented sample inputs only. No React, storage, network or live operational data.
import { evaluate, ASSUMPTIONS as DESK_ASSUMPTIONS, REGIONS } from './supportOpsModel.js';

export const ASSUMPTIONS = { hoursPerPerson: 30, paidHours: 37.5, hourlyPay: 55, users: 6000, loadLimit: 0.9, demandSwing: 0.1 };
// People supported in each region. The region list comes from Support operations, so both pages use the same three.
export const REGION_USERS = { amer: 3000, emea: 1800, apac: 1200 };
export { REGIONS };
export const HORIZONS = [{ id: 'week', name: 'This week', weeks: 1 }, { id: 'month', name: '4 weeks', weeks: 4 }, { id: 'quarter', name: 'Quarter', weeks: 13 }];
// A scenario describes one quarter of demand, so a chosen range stays inside it.
export const LAST_WEEK = HORIZONS.at(-1).weeks;
// regionPeople places each service's people. demandSplit places its work; without one, work follows people.
export const SERVICES = [
  { id: 'desk', name: 'Support desk', area: 'Support', owner: 'Support lead', people: 20, regionPeople: { amer: 10, emea: 6, apac: 4 }, demandSplit: { amer: 0.49, emea: 0.30, apac: 0.21 } },
  { id: 'onsite', name: 'On-site room support', area: 'Support', owner: 'Room support lead', people: 11, items: 60, hours: 4, rework: 0.05, regionPeople: { amer: 5, emea: 4, apac: 2 }, demandSplit: { amer: 0.45, emea: 0.36, apac: 0.19 } },
  { id: 'onboarding', name: 'Onboarding and training', area: 'Adoption', owner: 'Adoption lead', people: 10, items: 36, hours: 7, rework: 0.06, regionPeople: { amer: 5, emea: 3, apac: 2 } },
  { id: 'integrations', name: 'Integrations', area: 'Platform', owner: 'Platform lead', people: 12, items: 22, hours: 12, rework: 0.07, regionPeople: { amer: 6, emea: 4, apac: 2 } },
  { id: 'review', name: 'Report review', area: 'Quality', owner: 'Quality lead', people: 9, items: 150, hours: 1.4, rework: 0.04, regionPeople: { amer: 4, emea: 3, apac: 2 } },
];
export const AREAS = [...new Set(SERVICES.map((s) => s.area))];
export const SCENARIOS = [
  { id: 'normal', name: 'Normal quarter', supportScenario: 'steady', demand: {} },
  { id: 'release', name: 'New release', supportScenario: 'release', demand: { onboarding: 1.45, integrations: 1.12, review: 1.10 },
    demandSplit: { onboarding: { amer: 0.47, emea: 0.29, apac: 0.24 } } },
];
// How one service affects another. Invented for the sample. Only 'share' moves hours, through the borrow change.
export const LINKS = [
  { id: 'setup', from: 'integrations', to: 'onboarding', kind: 'limits', why: 'People can only be trained once their accounts and connections work.' },
  { id: 'help', from: 'onboarding', to: 'desk', kind: 'feeds', why: 'People who are still waiting for training ask the desk for help.' },
  { id: 'share', from: 'onsite', to: 'onboarding', kind: 'limits', modeled: true, why: 'Borrowed trainers come from this team, so its spare hours cap the help it can lend.' },
  { id: 'notes', from: 'desk', to: 'review', kind: 'feeds', why: 'Notes and transcripts the desk repairs go into the reports being reviewed.' },
  { id: 'rooms', from: 'onsite', to: 'review', kind: 'helps', why: 'Rooms that record clearly leave fewer mistakes to find in review.' },
  { id: 'lessons', from: 'review', to: 'onboarding', kind: 'helps', why: 'Mistakes that keep coming back show what training should cover.' },
];
export const LEVERS = [
  { id: 'hire', type: 'People', name: 'Hire three people', capacity: 90, firstWeek: 9, rampWeeks: 4, oneOff: 12000, monthly: 26813, owner: 'Services lead', dependency: 'Hiring approval and onboarding', evidence: 'Three people × 30 service hours; full effect in week 12.' },
  { id: 'borrow', type: 'People', name: 'Borrow one person from on-site support', capacity: 24, donor: 'onsite', donorCapacity: 30, firstWeek: 1, rampWeeks: 1, oneOff: 0, monthly: 0, owner: 'Room support lead', dependency: 'On-site cover remains at or below 90% load', evidence: '30 hours leave on-site support; 80% productivity adds 24 hours here.' },
  { id: 'train', type: 'Training', name: 'Train users in groups', demandRemoved: 0.12, firstWeek: 4, rampWeeks: 3, oneOff: 9000, monthly: 0, owner: 'Adoption lead', dependency: 'Group sessions and reusable training material', evidence: 'Sample assumption: 12% fewer onboarding hours at full effect.' },
  { id: 'automate', type: 'Tools and automation', name: 'Automate account setup', demandRemoved: 0.25, firstWeek: 6, rampWeeks: 3, oneOff: 30000, monthly: 1500, owner: 'Platform lead', dependency: 'Setup rules tested before use', evidence: 'Sample assumption: 25% fewer onboarding hours at full effect.' },
  { id: 'product', type: 'Product changes', name: 'Improve in-product setup', demandRemoved: 0.20, firstWeek: 8, rampWeeks: 2, oneOff: 22000, monthly: 0, owner: 'Product lead', dependency: 'Setup changes built and checked with users', evidence: 'Sample assumption: 20% fewer onboarding hours at full effect.' },
];
export const COMBINED_PLAN = ['borrow', 'train', 'automate'];
export const initialLeadershipState = () => ({ scenarioId: 'release', horizonId: 'quarter', range: { from: 1, to: LAST_WEEK }, selected: [], serviceId: 'onboarding', areaId: 'all', regionId: 'all' });
const sum = (xs, key) => xs.reduce((n, x) => n + x[key], 0);
export const effectAt = (lever, week) => Math.max(0, Math.min(1, (week - lever.firstWeek + 1) / lever.rampWeeks));

// The share of a service's work and people that sits in one region, or all of both.
export function regionShare(service, scenario, regionId) {
  if (regionId === 'all') return { demand: 1, people: 1 };
  if (!REGIONS.some((r) => r.id === regionId)) throw new Error('Unknown sample region');
  const people = service.regionPeople[regionId] / service.people;
  const split = scenario.demandSplit?.[service.id] || service.demandSplit;
  return { demand: split ? split[regionId] : people, people };
}

export function serviceInputs(scenarioId, { areaId = 'all', regionId = 'all', demandFactor = 1 } = {}) {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) throw new Error('Unknown sample scenario');
  if (areaId !== 'all' && !AREAS.includes(areaId)) throw new Error('Unknown sample service area');
  const desk = evaluate(scenario.supportScenario);
  return SERVICES.filter((s) => areaId === 'all' || s.area === areaId).map((s) => {
    const share = regionShare(s, scenario, regionId);
    const people = regionId === 'all' ? s.people : s.regionPeople[regionId];
    if (s.id === 'desk') {
      const capacity = sum(desk.queues, 'capacity') * share.people;
      const demand = sum(desk.queues, 'demand') * share.demand * demandFactor;
      return { ...s, people, share, demand, capacity, load: demand / capacity, items: desk.tickets * share.demand * demandFactor,
        rightFirstTime: 1 - desk.kpi.reopen,
        goodItems: desk.queues.reduce((n, q) => n + Math.min(1, q.capacity / q.demand) * q.tickets * (1 - q.reopen), 0) * share.demand,
        monthlyCost: desk.kpi.cost * DESK_ASSUMPTIONS.users * share.people,
        queues: desk.queues,
        worstQueue: [...desk.queues].sort((a, b) => b.load - a.load)[0] };
    }
    const items = s.items * (scenario.demand[s.id] || 1) * share.demand * demandFactor;
    const demand = items * s.hours * (1 + s.rework);
    const capacity = people * ASSUMPTIONS.hoursPerPerson;
    return { ...s, people, share, items, demand, capacity, load: demand / capacity, rightFirstTime: 1 - s.rework,
      goodItems: Math.min(items, capacity / (s.hours * (1 + s.rework))) * (1 - s.rework),
      monthlyCost: people * ASSUMPTIONS.paidHours * ASSUMPTIONS.hourlyPay * 52 / 12 };
  });
}

// A preset, or the weeks someone chose. Both become a first week, a last week and a count.
export function resolveHorizon(horizonId, range) {
  if (horizonId === 'custom') {
    const { from, to } = range || {};
    if (![from, to].every(Number.isInteger) || from < 1 || to > LAST_WEEK || from > to) throw new Error('Unknown sample week range');
    return { id: 'custom', from, to, weeks: to - from + 1 };
  }
  const preset = HORIZONS.find((h) => h.id === horizonId);
  if (!preset) throw new Error('Unknown sample horizon');
  return { ...preset, from: 1, to: preset.weeks };
}

// Every run starts in week 1, so a range that starts later still carries the work already waiting.
export function simulate({ scenarioId = 'release', horizonId = 'quarter', range, selected = [], areaId = 'all', regionId = 'all', demandFactor = 1 } = {}) {
  const horizon = resolveHorizon(horizonId, range);
  const inputs = serviceInputs(scenarioId, { areaId, regionId, demandFactor });
  const levers = LEVERS.filter((l) => selected.includes(l.id));
  const waiting = Object.fromEntries(inputs.map((s) => [s.id, 0]));
  const run = Array.from({ length: horizon.to }, (_, index) => {
    const week = index + 1;
    const services = inputs.map((s) => {
      let capacity = s.capacity;
      let multiplier = 1;
      for (const lever of levers) {
        const effect = effectAt(lever, week);
        if (s.id === 'onboarding') { capacity += (lever.capacity || 0) * effect * s.share.people; multiplier *= 1 - (lever.demandRemoved || 0) * effect; }
        if (s.id === lever.donor) capacity -= lever.donorCapacity * effect * s.share.people;
      }
      const demand = s.demand * multiplier;
      waiting[s.id] = Math.max(0, waiting[s.id] + demand - capacity);
      // Quality stays fixed as an explicit sample assumption; good output excludes reopened items.
      const goodItems = s.id === 'desk' ? s.goodItems : Math.min(s.items * multiplier, capacity / (s.hours * (1 + s.rework))) * s.rightFirstTime;
      return { ...s, demand, capacity, load: demand / capacity, waiting: waiting[s.id], goodItems };
    });
    return { week, services, waiting: sum(services, 'waiting'), demand: sum(services, 'demand'), capacity: sum(services, 'capacity') };
  });
  const weeks = run.slice(horizon.from - 1);
  const last = weeks.at(-1);
  const totalCapacity = sum(weeks, 'capacity');
  const qualityWeight = weeks.flatMap((w) => w.services).reduce((n, s) => n + s.items, 0);
  // The changes are paid for by onboarding, so their cost counts only where onboarding is in view.
  const costShare = inputs.find((s) => s.id === 'onboarding')?.share.people ?? 0;
  const monthlyAdded = costShare * levers.reduce((n, l) => n + l.monthly * Math.max(0, horizon.to - Math.max(l.firstWeek, horizon.from) + 1) / horizon.weeks, 0);
  const oneOff = costShare * sum(levers, 'oneOff');
  const months = horizon.to * 12 / 52; // a one-off is paid in week 1 and spread up to the last week shown
  const kpi = {
    demand: sum(weeks, 'demand') / horizon.weeks, capacity: totalCapacity / horizon.weeks,
    utilization: sum(weeks, 'demand') / totalCapacity,
    rightFirstTime: weeks.flatMap((w) => w.services).reduce((n, s) => n + s.items * s.rightFirstTime, 0) / qualityWeight,
    goodPerHour: weeks.reduce((n, w) => n + sum(w.services, 'goodItems'), 0) / totalCapacity,
    waiting: last.waiting,
    costPerUser: (sum(inputs, 'monthlyCost') + monthlyAdded + oneOff / months) / (regionId === 'all' ? ASSUMPTIONS.users : REGION_USERS[regionId]),
  };
  const hadWaiting = run.some((w) => w.waiting > 0);
  const clearWeek = hadWaiting ? run.find((w, i) => w.waiting === 0 && run.slice(0, i).some((earlier) => earlier.waiting > 0) && run.slice(i).every((later) => later.waiting === 0))?.week ?? null : 0;
  const warnings = last.services.filter((s) => s.load > ASSUMPTIONS.loadLimit && s.id !== 'onboarding' && s.load > inputs.find((i) => i.id === s.id).load).map((s) => `${s.name} is at ${Math.round(s.load * 100)}% load.`);
  return { horizon, weeks, services: last.services, kpi, clearWeek, warnings, cost: { oneOff, monthlyAdded } };
}

export function recommendations(options = {}) {
  const before = simulate({ ...options, selected: [] });
  return LEVERS.map((lever) => {
    const after = simulate({ ...options, selected: [lever.id] });
    return { ...lever, removed: before.kpi.waiting - after.kpi.waiting };
  }).sort((a, b) => b.removed - a.removed || a.oneOff - b.oneOff || a.firstWeek - b.firstWeek);
}

// The plan the page suggests: the least waiting work in the last week, then the lowest cost up to then.
// Every plan starts now, so the first week shown makes no difference to it.
// Plans that push another service over the load limit are left out. Five changes make 32 plans, so it checks them all.
export function suggestPlan({ scenarioId = 'release', horizonId = 'quarter', range } = {}) {
  const { to } = resolveHorizon(horizonId, range);
  const plans = Array.from({ length: 2 ** LEVERS.length }, (_, mask) => LEVERS.filter((_, i) => mask & (1 << i)).map((l) => l.id));
  const scored = plans.map((selected) => {
    const result = simulate({ scenarioId, horizonId: 'custom', range: { from: 1, to }, selected });
    const cost = result.cost.oneOff + result.cost.monthlyAdded * to * 12 / 52;
    return { selected, waiting: result.kpi.waiting, clearWeek: result.clearWeek, cost, warnings: result.warnings };
  }).filter((p) => p.warnings.length === 0);
  return scored.sort((a, b) => (Math.abs(a.waiting - b.waiting) > 1e-6 ? a.waiting - b.waiting : a.cost - b.cost || a.selected.length - b.selected.length))[0];
}

// One service split by region. A region stands alone here, while the all-regions view lets regions share work.
export function byRegion({ serviceId, ...options }) {
  return REGIONS.map((region) => {
    const result = simulate({ ...options, areaId: 'all', regionId: region.id });
    const service = result.services.find((s) => s.id === serviceId);
    return { id: region.id, name: region.name, people: service.people, demand: service.demand, capacity: service.capacity, load: service.load, waiting: service.waiting };
  });
}

// How far one service's answer moves if demand is lower or higher than the sample says.
export function demandRange({ serviceId, ...options }) {
  const swing = ASSUMPTIONS.demandSwing;
  const [low, mid, high] = [1 - swing, 1, 1 + swing].map((demandFactor) => simulate({ ...options, demandFactor }).services.find((s) => s.id === serviceId));
  const over = [low, mid, high].map((s) => s.load > ASSUMPTIONS.loadLimit);
  return { low, high, holds: over[0] === over[1] && over[1] === over[2] };
}

// Where each input comes from today, and the record a pilot would replace it with. Nothing on the page is measured.
export function inputBasis(service) {
  const desk = service.id === 'desk';
  const basis = desk ? 'Support operations sample' : 'Set by hand';
  return [
    { id: 'demand', name: 'Demand', value: service.demand, basis: desk ? basis : 'Worked out from items, hours and rework', pilot: 'Request or ticket records' },
    { id: 'capacity', name: 'Capacity', value: service.capacity, basis: desk ? basis : 'Worked out from people and hours', pilot: 'Staffing plan and time records' },
    { id: 'quality', name: 'Right first time', value: service.rightFirstTime, basis, pilot: 'Reopened and reworked items' },
    { id: 'region', name: 'Work by region', value: null, basis: 'Set by hand', pilot: 'Location of requests and people' },
  ];
}

// What one service relies on and what it affects, with the hours each neighbor can still take before its limit.
export function relationships(result, serviceId) {
  const room = (id) => { const s = result.services.find((x) => x.id === id); return s.capacity * ASSUMPTIONS.loadLimit - s.demand; };
  const side = (mine, other) => LINKS.filter((l) => l[mine] === serviceId).map((l) => ({ ...l, other: l[other], room: room(l[other]) }));
  return { reliesOn: side('to', 'from'), affects: side('from', 'to') };
}
