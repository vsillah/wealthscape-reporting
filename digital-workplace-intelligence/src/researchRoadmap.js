// Product roadmap for the research packet. An author's proposed sequence, not a
// committed plan: horizons end at the existing evidence gates and carry no delivery
// dates. Every item points at a prototype surface that already exists and runs on
// synthetic fixtures. Nothing here reflects BCG internal data, employee interviews
// or live integrations.
//
// `pain` indexes CUSTOMER_PAINS / PAIN_TRACE (the hypothesis the item answers).
// `finding` names a research section when the item answers a finding instead.
// `evidence` is null when the gate evidence is the hypothesis's own test.
export const ROADMAP_HORIZONS = [
  { id: "now", label: "Now", intent: "Validate one path", gate: "G1", icon: "next" },
  { id: "next", label: "Next", intent: "Measure and baseline", gate: "G2", icon: "waiting" },
  { id: "later", label: "Later", intent: "Sequence and fund", gate: "G3", icon: "open" },
];

export const ROADMAP_ITEMS = [
  { id: "P1", horizon: "now", icon: "plan", title: "Cross-tool workday path", pain: 0, outcomes: [11, 9], route: "today", response: "One day spine across the tools, by group", evidence: null, blocked: null },
  { id: "P2", horizon: "now", icon: "check", title: "Room readiness before the client moment", pain: 2, outcomes: [9, 14], route: "rooms", response: "Pre-meeting check with a next fix", evidence: null, blocked: null },
  { id: "P3", horizon: "now", icon: "handoff", title: "Case context handoff", pain: 3, outcomes: [3, 13], route: "handoff", response: "Joining brief with decisions and owners", evidence: null, blocked: null },
  { id: "P4", horizon: "next", icon: "track", title: "Outcome survey and baseline", pain: null, finding: { section: "outcomes", label: "Outcome ranking is an author estimate" }, outcomes: [], route: "outcomes", response: "Ranked outcomes ready to be re-scored", evidence: "Importance and satisfaction surveyed for every outcome", blocked: null },
  { id: "P5", horizon: "next", icon: "find", title: "Trusted tool finder", pain: 4, outcomes: [1, 2, 16], route: "finder", response: "Review and reuse signals at search", evidence: null, blocked: null },
  { id: "P6", horizon: "next", icon: "fix", title: "Support in the flow of work", pain: 1, outcomes: [11, 17], route: "support", response: "Recovery inside the task, named owner", evidence: null, blocked: "Service desk and incident data are internal" },
  { id: "P7", horizon: "later", icon: "scope", title: "Experience next to cost", pain: 5, outcomes: [15, 19], route: "scorecard", response: "One scorecard across four lenses", evidence: null, blocked: "Run-cost data is internal" },
  { id: "P8", horizon: "later", icon: "close", title: "Wave-one funding sequence", pain: null, finding: { section: "recommendations", label: "Move 3: fund in waves" }, outcomes: [], route: "waves", response: "Needs-based sequence for one group", evidence: "Validated ranking and a baseline scorecard accepted", blocked: null },
  { id: "P9", horizon: "later", icon: "setup", title: "Case planning for team leads", pain: null, finding: { section: "capabilities", label: "Cross-tool case thread is the gap" }, outcomes: [], route: "caseplan", response: "Capacity and next decision in one review", evidence: "Team-lead interviews and a capacity baseline", blocked: null },
];
