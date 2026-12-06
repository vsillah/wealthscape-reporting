// The day hub: one spine of eight steps, a different journey for each group, and the
// data feeds a live version would need. Everything here is SAMPLE DATA written for
// this prototype. No step reads a BCG system.
import { JOB_MAP, TOOLS, GROUPS } from "./data.js";
import { SOURCE_LIST, QUESTIONS, CLAIMS } from "./evidence.js";

// ─── The spine ──────────────────────────────────────────────────────────────────
// Each step opens one existing workspace. `when` is the fact that completes it:
// "confirm" (the user confirms), "closed" (the day is closed out), or a tool fact.
const IDS = ["plan", "find", "setup", "check", "do", "track", "fix", "close"];
const BASE = {
  plan:  { view: "workday",   when: "confirm",           cap: null },
  find:  { view: "finder",    when: "finder.decided",    cap: "finder" },
  setup: { view: "rooms",     when: "rooms.checked",     cap: "rooms" },
  check: { view: "rooms",     when: "rooms.ready",       cap: "rooms" },
  do:    { view: "handoff",   when: "handoff.confirmed", cap: "handoff" },
  track: { view: "scorecard", when: "confirm",           cap: "score" },
  fix:   { view: "support",   when: "support.handled",   cap: "support" },
  close: { view: "today",     when: "closed",            cap: "decide" },
};
export const SPINE = IDS.map((id, i) => ({ id, n: i + 1, label: JOB_MAP[i].step, goal: JOB_MAP[i].goal, ...BASE[id] }));

// What completes a step, in words, for the context bar.
export const WHEN_TEXT = {
  confirm: "you confirm it", closed: "the day is closed out",
  "finder.decided": "a tool is reused or a new build is logged",
  "rooms.checked": "the readiness check finishes",
  "rooms.ready": "the room is confirmed or a fix is sent",
  "handoff.confirmed": "the briefing is generated and the first tasks are confirmed",
  "support.handled": "the issue is resolved or handed off",
};

// ─── One journey per group ──────────────────────────────────────────────────────
// `path` is today's recommended route through the spine. Steps left out stay
// available, marked "Not on today's path". `lost` and `after` are sample minutes.
const J = {
  conveners: {
    objective: "Run the 13:00 client workshop in Boston with every remote participant able to hear and see.",
    priority: "Client moments that start on time",
    outcomes: [9, 14, 13],
    path: ["plan", "setup", "check", "do", "fix", "close"],
    wave: "Rooms and the workshop kit carry this group. Room readiness is a large investment, so this wave takes longer to finish than its starting position suggests.",
    steps: {
      plan:  { task: "Confirm the workshop is today’s priority and see where the day loses time" },
      find:  { task: "Find a reviewed agent to synthesize the workshop notes", preset: { q: "Interview synthesis" }, friction: "Search returns similar agents with no trust signal", lost: 15, after: 3, measure: "Time to find a trusted tool" },
      setup: { task: "Run the readiness check on Boston 12A an hour ahead", preset: { roomId: "bos" }, friction: "Room faults are found when the meeting starts", lost: 12, after: 1, measure: "Meeting start delay" },
      check: { task: "Act on the fault and confirm a healthy room", friction: "Remote participants cannot hear the room", lost: 10, after: 0, measure: "Time remote participants miss" },
      do:    { task: "Confirm the workshop agenda as project leader", preset: { role: "Project leader" }, friction: "Scope decisions sit in three places", lost: 20, after: 5, measure: "Time to get the agenda agreed" },
      track: { task: "Read meetings that start on time on the scorecard" },
      fix:   { task: "Report the room display that will not pair", preset: { issueId: "display" }, friction: "A display fault means leaving the room to find support", lost: 30, after: 5, measure: "Time back to task" },
      close: { task: "Capture decisions and owners before people leave the room", friction: "Decisions reach the team the next morning", lost: 20, after: 3, measure: "Time from meeting to decisions" },
    },
  },
  caseteams: {
    objective: "Get a new consultant productive on Project Meridian before Thursday’s options page is due.",
    priority: "Context and tools without the hunt",
    outcomes: [3, 5, 11],
    path: ["plan", "find", "do", "fix", "close"],
    wave: "Handoff, support in flow and saved-time guidance are small and medium investments. This group can reach the bar quickly once it is funded.",
    steps: {
      plan:  { task: "Confirm today’s deliverable and see where the day loses time" },
      find:  { task: "Find a reviewed market-sizing agent for the options page", preset: { q: "Market sizing" }, friction: "Dozens of similar agents and no sign of which is trusted", lost: 15, after: 3, measure: "Time to find a trusted tool" },
      setup: { task: "Check London 4C for Thursday’s workshop", preset: { roomId: "lon" }, friction: "Room state is unknown until the meeting starts", lost: 12, after: 1, measure: "Meeting start delay" },
      check: { task: "Confirm the room is ready for the client" },
      do:    { task: "Brief the joining consultant and confirm the first tasks", preset: { role: "Consultant" }, friction: "Context comes from three people, two threads and last week’s deck", lost: 45, after: 10, measure: "Time to productive on a new case" },
      track: { task: "Read time back to task on the scorecard" },
      fix:   { task: "Get back online on the client’s guest Wi-Fi", preset: { issueId: "vpn" }, friction: "A dropped connection means leaving the model for a support queue", lost: 30, after: 4, measure: "Time back to task" },
      close: { task: "Put today’s decisions and owners in the team workspace", friction: "Decisions live in one person’s notes", lost: 20, after: 3, measure: "Time from meeting to decisions" },
    },
  },
  enablers: {
    objective: "Clear this morning’s refresh, access and room faults so nobody starts client work on a phone.",
    priority: "Problems fixed without a ticket chase",
    outcomes: [11, 7, 17],
    path: ["plan", "setup", "check", "fix", "track", "close"],
    wave: "Support in flow and device refresh serve this group and also lift case teams, which makes them efficient to fund early.",
    steps: {
      plan:  { task: "Confirm which faults to clear first today" },
      find:  { task: "Find a reviewed agent for a cost baseline", preset: { q: "Cost benchmarking" }, friction: "Search returns similar agents with no trust signal", lost: 15, after: 3, measure: "Time to find a trusted tool" },
      setup: { task: "Run the readiness check on Atlanta 7B before the afternoon sessions", preset: { roomId: "atl" }, friction: "Faults are reported by the people in the room", lost: 12, after: 1, measure: "Meeting start delay" },
      check: { task: "Send a technician with the check results attached", friction: "The technician arrives without knowing what failed", lost: 15, after: 3, measure: "Time to start the repair" },
      do:    { task: "Brief a colleague joining the support rota", preset: { role: "Consultant" } },
      track: { task: "Read time back to task and service restored on the scorecard" },
      fix:   { task: "Restore access after an overnight laptop refresh", preset: { issueId: "access" }, friction: "Two case tools ask for access again after a refresh", lost: 35, after: 6, measure: "Time back to task" },
      close: { task: "Log what was fixed and what was handed off", friction: "Fixes are re-explained at the next shift", lost: 20, after: 3, measure: "Time to hand over open issues" },
    },
  },
  builders: {
    objective: "Decide whether to build a cost-benchmarking agent or reuse one that is already reviewed.",
    priority: "Reuse before build",
    outcomes: [2, 1, 16],
    path: ["plan", "find", "track", "close"],
    wave: "Reuse check and trust labels are small investments. This group is far from the bar today and moves a long way on little effort.",
    steps: {
      plan:  { task: "Confirm the build question and what a duplicate would cost" },
      find:  { task: "Run the reuse-before-build check for cost benchmarking", preset: { q: "Cost benchmarking" }, friction: "Building new is faster than finding what exists", lost: 15, after: 3, measure: "Time to find a trusted tool" },
      setup: { task: "Check a room for the build review", preset: { roomId: "lon" } },
      check: { task: "Confirm the room is ready" },
      do:    { task: "Brief a colleague joining the build", preset: { role: "Consultant" } },
      track: { task: "Read reuse of shared tools on the scorecard", friction: "Nobody can see whether building compounds or duplicates", lost: 25, after: 5, measure: "Time to see reuse" },
      fix:   { task: "Report a connection problem", preset: { issueId: "vpn" } },
      close: { task: "Publish the decision so the next builder finds it", friction: "The reuse decision is not recorded anywhere", lost: 20, after: 3, measure: "Time to share the decision" },
    },
  },
  leaders: {
    objective: "Decide what wave one funds, with cost to serve next to experience.",
    priority: "Value and cost in one view",
    outcomes: [19, 15, 20],
    path: ["plan", "check", "track", "close"],
    wave: "Cost view and scorecard serve this group. Cost to serve stays blocked until run-cost data arrives, so this wave depends on the day-60 gate.",
    steps: {
      plan:  { view: "waves", task: "Pick the group wave one should finish" },
      find:  { task: "Find a reviewed cost-benchmarking agent", preset: { q: "Cost benchmarking" } },
      setup: { task: "Check a room for the investment review", preset: { roomId: "lon" } },
      check: { view: "sources", when: "confirm", cap: null, task: "Check which sources are verified and which are pending", friction: "A decision rests on figures nobody has re-checked", lost: 30, after: 5, measure: "Time to confirm the evidence" },
      do:    { task: "Brief a colleague joining the review", preset: { role: "Project leader" } },
      track: { task: "Read experience next to cost to serve", friction: "Usage and spend are reported separately", lost: 40, after: 10, measure: "Time to see value next to cost" },
      fix:   { task: "See how the sample incident was handled", preset: { issueId: "vpn" } },
      close: { task: "Record the wave decision and what would change it", friction: "The decision and its conditions are not written down", lost: 20, after: 3, measure: "Time to record the decision" },
    },
  },
  teamleads: {
    objective: "Balance associate capacity against client delivery demand before the next case decision.",
    priority: "Capacity where the work is",
    outcomes: [3, 5, 13],
    path: ["plan", "track", "close"],
    wave: "The team lead view connects case-team friction to staffing choices. It is a planning aid, not a performance or billing system.",
    steps: {
      plan:  { task: "Review delivery load, internal time and the next commitments before assigning work" },
      find:  { task: "Find open work by capability and case stage", preset: { q: "Open work by capability" } },
      setup: { task: "Check the next client commitments before moving an owner", preset: { roomId: "lon" } },
      check: { task: "Confirm the load view and its sample-data limits" },
      do:    { task: "Align owners on the next delivery wave", preset: { role: "Project leader" } },
      track: { task: "Read conversion, handoff and time-to-decision signals before staffing the next wave", friction: "Capacity and case-flow signals sit in separate updates", lost: 35, after: 10, measure: "Time to rebalance work" },
      fix:   { task: "Resolve a blocked handoff before adding more work", preset: { issueId: "access" }, friction: "One owner is over capacity while a handoff waits", lost: 25, after: 6, measure: "Time to unblock a handoff" },
      close: { task: "Share the rebalance decision and the next check-in", friction: "Staffing decisions stay in email", lost: 20, after: 3, measure: "Time to share the staffing decision" },
    },
  },
};

// Scan-first labels: [short task, short friction]. The full sentences above stay
// available in each step's details.
const SHORT = {
  conveners: { plan: ["Confirm today’s priority"], find: ["Find a notes agent", "No trust signal in search"], setup: ["Check Boston 12A", "Faults found at the start"], check: ["Confirm a healthy room", "Remote people can’t hear"], do: ["Confirm the agenda", "Scope sits in three places"], track: ["Read on-time starts"], fix: ["Report the display", "Leaving the room for support"], close: ["Capture decisions", "Decisions arrive next day"] },
  caseteams: { plan: ["Confirm the deliverable"], find: ["Find a sizing agent", "No trust signal in search"], setup: ["Check London 4C", "Room state unknown"], check: ["Confirm the room"], do: ["Brief the new joiner", "Context is scattered"], track: ["Read time back to task"], fix: ["Get back online", "Dropped Wi-Fi, support queue"], close: ["Post decisions", "Decisions in one notebook"] },
  enablers:  { plan: ["Rank today’s faults"], find: ["Find a baseline agent", "No trust signal in search"], setup: ["Check Atlanta 7B", "Faults reported by users"], check: ["Send a technician", "Technician arrives blind"], do: ["Brief the rota joiner"], track: ["Read service measures"], fix: ["Restore access", "Access lost after refresh"], close: ["Log fixes and handoffs", "Fixes get re-explained"] },
  builders:  { plan: ["Frame the build question"], find: ["Run the reuse check", "Building beats finding"], setup: ["Check a room"], check: ["Confirm the room"], do: ["Brief a co-builder"], track: ["Read tool reuse", "Reuse is invisible"], fix: ["Report a problem"], close: ["Publish the decision", "Decision not recorded"] },
  leaders:   { plan: ["Pick wave one"], find: ["Find a benchmark agent"], setup: ["Check a room"], check: ["Check source health", "Figures not re-checked"], do: ["Brief a reviewer"], track: ["Read value next to cost", "Usage and spend apart"], fix: ["Review the incident"], close: ["Record the decision", "Conditions not written"] },
  teamleads: { plan: ["Review team capacity"], find: ["Find open work", "Open work is spread across updates"], setup: ["Check next commitments"], check: ["Confirm the load view", "Sample signals need context"], do: ["Align the next wave"], track: ["Read flow and load", "Capacity signals are split"], fix: ["Unblock a handoff", "One owner is over capacity"], close: ["Share the rebalance", "Staffing decisions stay in email"] },
};

export function journeyFor(groupId) {
  const j = J[groupId];
  const steps = SPINE.map((s) => ({ ...s, ...j.steps[s.id], short: SHORT[groupId][s.id][0], fshort: SHORT[groupId][s.id][1] || null, on: j.path.includes(s.id) }));
  return { ...j, group: GROUPS.find((g) => g.id === groupId), steps };
}

// ─── Day state ──────────────────────────────────────────────────────────────────
// One record per group: steps the user confirmed, tool state, and whether the day is
// closed. Tool state lives here so it survives navigation and returns to the hub.
export const EMPTY_DAY = { confirmed: [], tools: {}, closed: false };

export function toolInit(tool, preset = {}) {
  if (tool === "finder") return { q: preset.q || "Market sizing", reused: 0, built: 0, avoided: 0, checking: false, msg: "", last: "" };
  if (tool === "rooms") return { roomId: preset.roomId || "bos", run: 0, runRoom: null, doneRun: 0, result: null, action: null, found: 0 };
  if (tool === "handoff") return { role: preset.role || TOOLS.handoff.roles[0], made: false, done: [] };
  return { issueId: preset.issueId || null, run: 0, doneRun: 0, log: [] };
}

function fact(when, day) {
  const t = day.tools;
  const room = t.rooms && TOOLS.rooms.list.find((r) => r.id === t.rooms.roomId);
  switch (when) {
    case "closed": return day.closed && "Day closed";
    case "finder.decided": return t.finder && t.finder.reused + t.finder.built > 0 && (t.finder.last ? `Reused ${t.finder.last}` : "New build logged");
    case "rooms.checked": {
      const r = t.rooms; if (!r || !r.run || r.runRoom !== r.roomId || r.doneRun !== r.run || r.result === "error" || !r.result) return false;
      return r.result === "fault" ? `Fault found in ${room.name} before the meeting` : `${room.name} passed every check`;
    }
    case "rooms.ready": {
      const r = t.rooms; if (!r || !r.run || r.runRoom !== r.roomId || r.doneRun !== r.run || r.result === "error" || !r.result) return false;
      if (r.result === "ready") return `${room.name} is ready`;
      return r.action === "moved" ? `Session moved to ${room.alt}` : r.action === "tech" ? `Technician sent, ${room.alt} held as backup` : false;
    }
    case "handoff.confirmed": {
      const h = t.handoff; if (!h || !h.made) return false;
      const tasks = TOOLS.handoff.tasks[h.role];
      return tasks.every((x) => h.done.includes(x)) && `${h.role} briefed, ${tasks.length} of ${tasks.length} first tasks confirmed`;
    }
    case "support.handled": {
      const s = t.support; if (!s || !s.log.length) return false;
      const last = s.log[s.log.length - 1];
      return last === "resolved" ? "Resolved in chat, no ticket" : "Handed off with context";
    }
    default: return false;
  }
}

// Status of every step for one group's day.
export function dayStatus(groupId, day = EMPTY_DAY) {
  const j = journeyFor(groupId);
  const pathOpen = (s) => s.on && s.id !== "close";
  let steps = j.steps.map((s) => {
    const result = s.when === "confirm" ? (day.confirmed.includes(s.id) && "Confirmed") : fact(s.when, day);
    return { ...s, done: !!result, result: result || null };
  });
  const open = steps.filter((s) => pathOpen(s) && !s.done);
  const next = open[0] || (!day.closed ? steps.find((s) => s.id === "close") : null);
  steps = steps.map((s) => ({ ...s, state: s.done ? "done" : next && s.id === next.id ? "next" : s.id === "close" ? (open.length ? "waiting" : "next") : s.on ? "open" : "off" }));
  const friction = steps.filter((s) => s.on && s.lost);
  const lostNow = friction.reduce((a, s) => a + (s.done ? s.after : s.lost), 0);
  const lostBase = friction.reduce((a, s) => a + s.lost, 0);
  const active = friction.filter((s) => !s.done).sort((a, b) => b.lost - a.lost)[0] || null;
  const ready = steps.filter((s) => s.done && s.id !== "plan" && s.id !== "close").map((s) => ({ id: s.id, label: s.label, text: s.result === "Confirmed" ? s.short : s.result, cap: s.cap }));
  const pathSteps = steps.filter((s) => s.on);
  return { ...j, steps, next: steps.find((s) => s.state === "next") || null, open, friction, lostNow, lostBase, active, ready, doneCount: pathSteps.filter((s) => s.done).length, pathCount: pathSteps.length, closed: day.closed };
}

// The step a workspace belongs to, for the context bar.
export function stepForView(status, view, activeId) {
  const hits = status.steps.filter((s) => s.view === view);
  return hits.find((s) => s.id === activeId) || hits.find((s) => s.on && !s.done) || hits.find((s) => s.on) || hits[0] || null;
}

// ─── Data feeds ─────────────────────────────────────────────────────────────────
// What each workspace would read in a live version, and what it reads here. `mode`
// uses the ledger's vocabulary. Nothing is connected to a BCG system.
const pending = SOURCE_LIST.filter((s) => !s.checked);
const q = (i) => QUESTIONS[i];
export const FEEDS = [
  { id: "sources", nextShort: "Confirm the posting wording", name: "Public sources", used: "Decision brief, evidence", mode: pending.length ? "Re-check pending" : "Sourced", confidence: "High",
    fresh: `${SOURCE_LIST.length - pending.length} of ${SOURCE_LIST.length} re-checked 6 Dec 2026`,
    limit: pending.length ? `${pending.map((s) => s.ref).join(", ")} could not be opened directly by the verifier. ${CLAIMS.filter((c) => pending.some((s) => s.key === c.source)).length} role-scope claims rest on it.` : "Every source was re-checked against the live page.",
    next: pending.length ? "Open the posting while signed in and confirm the wording, or replace it with the BCG careers page." : "Re-check before each share.", view: "sources" },
  { id: "outcomes", nextShort: "Run the outcome survey · day 60", name: "Outcome scores", used: "Outcomes, wave planner, group priorities", mode: "Estimate", confidence: "Low", fresh: "Author’s estimate, Dec 2026",
    limit: "Importance and satisfaction are directional. No BCGer has been surveyed.", next: `Run the outcome survey. Closes ${q(0).id} and ${q(1).id} at the day-60 gate.`, view: "questions" },
  { id: "frictions", nextShort: "Follow one working week · day 30", name: "Workday friction", used: "Today, workday friction", mode: "Hypothesis", confidence: "Low", fresh: "Author’s hypotheses, Dec 2026",
    limit: "Where the day loses time is untested, and every minute shown is a sample value.", next: "Follow one working week with three groups before the day-30 gate.", view: "claims", claims: ["C-13", "C-14", "C-15", "C-16", "C-17", "C-21"] },
  { id: "catalog", nextShort: "Review marketplace search logs", name: "Agent catalog and usage", used: "Tool finder", mode: "Sample", confidence: "Low", fresh: "Static sample, 9 invented agents",
    limit: "Not connected to an agent marketplace. Runs, ratings and review status are invented.", next: "Review search logs and review status with the marketplace owner.", view: "finder" },
  { id: "rooms", nextShort: "Sample room start delays", name: "Room telemetry", used: "Room readiness", mode: "Sample", confidence: "Low", fresh: "Static sample, 4 invented rooms",
    limit: `Not connected to room systems. Check results are scripted. ${q(3).id} is open.`, next: "Learn the room estate from the team that runs it, then sample start delays.", view: "rooms" },
  { id: "case", nextShort: "Shadow two mid-case joiners", name: "Case knowledge base", used: "Case handoff", mode: "Sample", confidence: "Low", fresh: "Static sample, 1 fictional case",
    limit: "Not connected to case workspaces. Project Meridian is fictional.", next: "Shadow two people joining a case mid-stream.", view: "handoff" },
  { id: "service", nextShort: "Review ticket data", name: "Service desk and incidents", used: "Support in flow", mode: "Sample", confidence: "Low", fresh: "Static sample, 3 scripted issues",
    limit: `Not connected to service management. ${q(4).id} is open.`, next: "Review ticket data and time-to-resume with the service owner.", view: "support" },
  { id: "cost", nextShort: "Request finance data · day 60", name: "Run cost by portfolio", used: "Scorecard, cost to serve", mode: "Blocked", confidence: "None", fresh: "No data",
    limit: `The cost-to-serve lens shows effort units in place of cost. ${q(2).id} is open.`, next: "Request finance and vendor data. Opens at the day-60 gate.", view: "questions" },
];
export const feedFor = (view) => FEEDS.find((f) => f.view === view && ["catalog", "rooms", "case", "service"].includes(f.id));
