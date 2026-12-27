// Support operations: a small, deterministic staffing model for a team that supports Joonta.
// Every number here is invented for the sample. Nothing is read from a customer or a live system.

export const QUEUES = [
  { id: "access",   name: "Sign-in and access",   tickets: 310, auto: 0.40, autoReopen: 0.08, handle: 0.5, fcr: 0.84, reopen: 0.05, home: 5 },
  { id: "calendar", name: "Calendar sync",        tickets: 115, auto: 0.20, autoReopen: 0.08, handle: 0.8, fcr: 0.77, reopen: 0.07, home: 4 },
  { id: "rooms",    name: "Rooms and devices",    tickets: 70,  auto: 0.05, autoReopen: 0.08, handle: 1.1, fcr: 0.72, reopen: 0.07, home: 4 },
  { id: "notes",    name: "Notes and transcripts", tickets: 95, auto: 0.15, autoReopen: 0.08, handle: 0.9, fcr: 0.75, reopen: 0.08, home: 4 },
  { id: "reports",  name: "Reports and sharing",  tickets: 100, auto: 0.20, autoReopen: 0.08, handle: 0.7, fcr: 0.79, reopen: 0.06, home: 3 },
];

export const REGIONS = [
  { id: "amer", name: "Americas", wait: 1.0 },
  { id: "emea", name: "EMEA", wait: 0.9 },
  { id: "apac", name: "APAC", wait: 1.5 }, // thinner overnight cover, so people wait longer
];

export const ASSUMPTIONS = {
  users: 6000,          // people supported
  ticketHours: 30,      // hours a week each specialist spends on issues
  paidHours: 37.5,
  rate: 55,             // dollars an hour, fully loaded
  borrowedSpeed: 0.8,   // a specialist working outside their home queue
  coverSpeed: 0.75,      // temporary cover
  coverPeople: 3,
  coverRate: 70,
  engineeringHours: 40,
  guideHours: 12,
};

// Each action is one kind of decision a leader makes in the service review.
export const ACTIONS = {
  guide:  { kind: "Fix",  name: "Publish a fix guide", effect: "Fewer repeat questions and shorter calls. Uses 12 team hours this week." },
  root:   { kind: "Fix",  name: "Remove the root cause", effect: "Engineering halves the extra demand. Costs 40 engineering hours." },
  cover:  { kind: "Fund", name: "Add temporary cover", effect: "Three people for a week, at 75% of a specialist’s speed." },
  narrow: { kind: "Stop", name: "Limit the assistant to simple requests", effect: "It closes fewer issues, and far fewer of them come back." },
};

export const SCENARIOS = [
  {
    id: "steady", name: "Normal week", focus: "access", change: {}, actions: [],
    happened: "Demand is close to plan and everyone is working in their home queue.",
    breaks: "Nothing is over its limit. Use the week to fix repeat issues.",
    plan: { rebalance: false, actions: [] },
    why: "Hold. Moving people now would slow them down for no gain.",
  },
  {
    id: "release", name: "New release", focus: "notes", actions: ["guide", "root", "cover"],
    change: { notes: { tickets: 2.0 }, reports: { tickets: 1.25 } },
    happened: "A new version of meeting notes shipped on Monday. Questions about notes doubled, and report questions followed.",
    breaks: "Design and transition. The release went out before users and the support team were ready.",
    plan: { rebalance: true, actions: ["guide", "root"] },
    why: "Move people first, then remove the cause. Temporary cover would treat the symptom.",
  },
  {
    id: "outage", name: "Calendar outage", focus: "calendar", actions: ["guide", "root", "cover"],
    change: { calendar: { tickets: 2.8, handle: 0.75 }, rooms: { tickets: 1.15 } },
    happened: "A calendar provider had an outage. Meetings stopped syncing, and people are reporting the same problem.",
    breaks: "Engage. Users had no notice, so each of them opened an issue.",
    plan: { rebalance: false, actions: ["guide", "root"] },
    why: "One clear notice cuts repeat reports, and a workaround cuts the rest. Leave people where they are.",
  },
  {
    id: "short", name: "Short-staffed", focus: "access", actions: ["guide", "cover"],
    change: { access: { away: 2 }, calendar: { away: 1 }, rooms: { away: 1 } },
    happened: "Four of 20 specialists are out this week. Demand hasn’t changed.",
    breaks: "Plan. Two of the four cover the same queue, so the gap lands in one place.",
    plan: { rebalance: true, actions: ["cover"] },
    why: "Moving people gets inside the limits, with no slack left. One week of cover gives the team room.",
  },
  {
    id: "assistant", name: "Assistant misses", focus: "access", actions: ["narrow", "guide", "cover"],
    change: { access: { auto: 0.65, autoReopen: 0.55 } },
    happened: "The AI assistant now closes 65% of sign-in issues, up from 40%. More than half of those come back.",
    breaks: "Engage. The assistant closes issues it hasn’t solved, and people have to ask twice.",
    plan: { rebalance: false, actions: ["narrow"] },
    why: "The automation number looks better while the service gets worse. Pull it back to what it does well.",
  },
];

// A limit set ahead of time. Crossing it calls for a decision.
export const LIMITS = { timeLost: 1.5, fcr: 0.7, resolve: 12, reopen: 0.1, csat: 85, cost: 32, load: 0.9 };

const byId = (id) => SCENARIOS.find((s) => s.id === id);
const sum = (xs) => xs.reduce((a, b) => a + b, 0);

export function availableStaff(scenarioId) {
  const { change } = byId(scenarioId);
  return Object.fromEntries(QUEUES.map((q) => [q.id, q.home - (change[q.id]?.away || 0)]));
}

function resolveHours(load) {
  const u = Math.min(load, 0.95);
  return 1.5 + (1.2 * u * u) / (1 - u) + Math.max(0, load - 0.95) * 60;
}
const lostHours = (resolve, reopen) => 0.6 + 0.08 * resolve + reopen;
const satisfaction = (lost, reopen) => Math.max(0, Math.min(100, 95 - 7 * Math.max(0, lost - 0.8) - 40 * Math.max(0, reopen - 0.06)));

export function evaluate(scenarioId, staff = availableStaff(scenarioId), actions = []) {
  const s = byId(scenarioId);
  const A = ASSUMPTIONS;
  const on = (id) => actions.includes(id);
  const available = availableStaff(scenarioId);

  const queues = QUEUES.map((q) => {
    const c = s.change[q.id] || {};
    const focus = q.id === s.focus;
    let factor = c.tickets || 1;
    if (focus && on("root")) factor = 1 + (factor - 1) / 2;
    let tickets = q.tickets * factor;
    let handle = q.handle * (c.handle || 1);
    let fcr = q.fcr;
    let hours = 0;
    if (focus && on("guide")) { tickets *= 0.88; handle *= 0.88; fcr += 0.04; hours -= A.guideHours; }
    const narrowed = focus && on("narrow");
    const auto = narrowed ? 0.35 : c.auto ?? q.auto;
    const autoReopen = narrowed ? 0.06 : c.autoReopen ?? q.autoReopen;

    const people = staff[q.id];
    const borrowed = Math.max(0, people - available[q.id]);
    const cover = focus && on("cover") ? A.coverPeople : 0;
    hours += (people - borrowed + borrowed * A.borrowedSpeed + cover * A.coverSpeed) * A.ticketHours;

    const comeBack = tickets * auto * autoReopen;
    const handled = tickets * (1 - auto) + comeBack;
    const demand = handled * handle * (1 + q.reopen);
    const capacity = Math.max(1, hours);
    const load = demand / capacity;
    const strain = Math.min(0.25, Math.max(0, load - 0.85) * 0.5);
    const helpers = (borrowed + cover) / Math.max(1, people + cover);
    fcr = Math.max(0.3, fcr - strain - 0.08 * helpers);
    const teamReopen = q.reopen + strain * 0.4;
    const reopen = (handled * teamReopen + comeBack) / tickets;
    const resolve = resolveHours(load);
    const lost = lostHours(resolve, reopen);
    return { id: q.id, name: q.name, tickets, handled, auto, people, borrowed, cover, demand, capacity, load, fcr, reopen, resolve, lost, csat: satisfaction(lost, reopen),
      regions: REGIONS.map((r) => { const l = lostHours(resolve * r.wait, reopen); return { id: r.id, csat: satisfaction(l, reopen) }; }) };
  });

  const tickets = sum(queues.map((q) => q.tickets));
  const handled = sum(queues.map((q) => q.handled));
  const mean = (key, weight = "tickets", total = tickets) => sum(queues.map((q) => q[key] * q[weight])) / total;
  const team = sum(QUEUES.map((q) => q.home)); // people away are still paid
  const monthly = (team * A.paidHours * A.rate * 52) / 12
    + (on("cover") ? A.coverPeople * A.paidHours * A.coverRate : 0) // one week of cover, paid once
    + (on("root") ? A.engineeringHours * A.rate : 0);
  const kpi = {
    timeLost: mean("lost"), fcr: mean("fcr", "handled", handled), resolve: mean("resolve", "handled", handled),
    reopen: mean("reopen"), auto: mean("auto"), csat: mean("csat"), cost: monthly / A.users,
  };
  const slowest = queues.reduce((a, b) => (b.resolve > a.resolve ? b : a));
  return { queues, kpi, tickets, slowest };
}

export function overLimit(key, value) {
  return key === "fcr" || key === "csat" ? value < LIMITS[key] : value > LIMITS[key];
}

// Move one person at a time, always taking the most helpful move, until no move helps. A move helps when
// it saves users time without pushing another queue over its load limit: a good average can hide that.
export function rebalance(scenarioId, start = availableStaff(scenarioId), actions = []) {
  const score = (people) => {
    const r = evaluate(scenarioId, people, actions);
    return r.kpi.timeLost + 2 * sum(r.queues.map((q) => Math.max(0, q.load - LIMITS.load)));
  };
  let staff = { ...start };
  let best = score(staff);
  for (let i = 0; i < 20; i += 1) {
    const moves = QUEUES.flatMap((from) => QUEUES.filter((to) => to.id !== from.id && staff[from.id] > 1).map((to) => {
      const next = { ...staff, [from.id]: staff[from.id] - 1, [to.id]: staff[to.id] + 1 };
      return { next, score: score(next) };
    })).sort((x, y) => x.score - y.score);
    if (!moves.length || moves[0].score >= best - 0.01) break;
    staff = moves[0].next;
    best = moves[0].score;
  }
  return staff;
}

export function recommended(scenarioId) {
  const { plan } = byId(scenarioId);
  const start = availableStaff(scenarioId);
  return { actions: plan.actions, staff: plan.rebalance ? rebalance(scenarioId, start, plan.actions) : start };
}
