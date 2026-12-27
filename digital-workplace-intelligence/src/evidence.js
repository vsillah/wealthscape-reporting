// Evidence architecture: every claim in the prototype, its type, status, confidence,
// scope, date and source. Built from data.js so the ledger cannot drift from the app.
import { ROLE_SCOPE, MARKET_SIGNALS, CUSTOMER_PAINS, SOURCES, AREAS, UNKNOWNS } from "./data.js";

const id = (n) => "C-" + String(n).padStart(2, "0");
let n = 0;

const roleClaims = ROLE_SCOPE.items.map((i) => ({
  id: id(++n), type: "Role scope", status: "Sourced", confidence: "High", area: i.area,
  text: `The role covers ${AREAS[i.area].name.toLowerCase()}: ${i.body.charAt(0).toLowerCase()}${i.body.slice(1)}`,
  source: "posting", scope: "This role", date: SOURCES.posting.date,
  lift: "Confirm the wording against the live posting, which can change or close.", usedIn: ["brief", "outcomes"],
}));

const signalClaims = MARKET_SIGNALS.map((s) => {
  const bcg = s.scope === "BCG firmwide";
  return {
    id: id(++n), type: "Public figure", status: "Sourced", confidence: bcg ? "High" : "Medium", area: "collab",
    text: s.body, source: s.source, scope: s.scope, date: SOURCES[s.source].date,
    lift: bcg ? "Confirm the figure against the live page." : s.source === "cio" ? "A press interview. Confirm the quote, and look for a BCG publication that states it." : "A cross-company figure. Replace it with BCG’s own number when one is available.",
    usedIn: s.source === "aiAtWork" ? ["scorecard"] : ["brief", "finder"],
  };
});

const hypothesisClaims = CUSTOMER_PAINS.map((p, i) => ({
  id: id(++n), type: "Hypothesis", status: "Needs validation", confidence: "Low",
  area: ["ops", "ops", "workplace", "collab", "collab", "econ"][i],
  text: p.pain, source: null, scope: "Untested. No BCG employee was interviewed.", date: "Dec 2026",
  lift: p.test, usedIn: [["workday"], ["support"], ["rooms"], ["handoff"], ["finder"], ["scorecard"]][i],
}));

const modelClaims = [
  { type: "Estimate", area: "econ", text: "Importance and satisfaction scores for the 20 outcomes.", scope: "Directional estimate by the author", lift: "Survey importance and satisfaction with BCGers, then re-rank.", usedIn: ["outcomes", "waves"] },
  { type: "Sample", area: "econ", text: "Five needs-based groups and the outcomes each one cares about.", scope: "Sample data", lift: "Form groups from the survey results by shared needs.", usedIn: ["waves"] },
  { type: "Sample", area: "ops", text: "Minutes lost at each point in the illustrative workday.", scope: "Sample data", lift: "Measure with a diary study and support data.", usedIn: ["workday", "scorecard"] },
  { type: "Sample", area: "collab", text: "Agents, rooms, the case and the incident shown in the tools.", scope: "Sample data, invented", lift: "Connect each tool to real catalog, room and service data.", usedIn: ["finder", "rooms", "handoff", "support"] },
  { type: "Sample", area: "econ", text: "Fifteen investments, their effort sizes and the satisfaction each one adds.", scope: "Sample data", lift: "Size each investment with the owning team and finance.", usedIn: ["waves", "scorecard"] },
  { type: "Assumption", area: "collab", text: "Share of AI-saved time that reaches client value, and working weeks per year.", scope: "Assumption by the author", lift: "Pulse question plus case team sampling.", usedIn: ["scorecard"] },
  { type: "Sample", area: "collab", text: "Calendar, meeting, and transcription adapter contracts shown in the interoperability proof surface.", scope: "Product-contract proof; no live accounts", lift: "Validate provider scopes, webhook signatures, retention and tenant policy with each client.", usedIn: ["interop"] },
].map((c) => ({ ...c, id: id(++n), status: c.type === "Estimate" || c.type === "Assumption" ? "Needs validation" : "Sample", confidence: "Low", source: null, date: "Dec 2026" }));

export const CLAIMS = [...roleClaims, ...signalClaims, ...hypothesisClaims, ...modelClaims];
export const claimById = (cid) => CLAIMS.find((c) => c.id === cid);

// Source register. Public publication and interview pages were re-checked on
// 6 Dec 2026. The LinkedIn posting remains pending because the original URL
// is not directly accessible to the verifier; the official BCG careers index
// only corroborates the role title and high-level scope.
export const SOURCE_LIST = Object.entries(SOURCES).map(([key, s], i) => ({
  key, ref: "S" + (i + 1), ...s,
  tier: s.kind === "Press interview" ? "Secondary: press" : "Primary: BCG",
  scope: key === "posting" ? "This role" : key === "aiAtWork" ? "Cross-company survey, not BCG-specific" : key === "cio" ? "Statements by BCG’s CIO" : "BCG firmwide",
  checked: key !== "posting",
  claims: CLAIMS.filter((c) => c.source === key).map((c) => c.id),
}));
export const sourceRef = (key) => SOURCE_LIST.find((s) => s.key === key);

// Open questions. Each is blocked from outside BCG and assigned to a gate.
export const QUESTIONS = UNKNOWNS.map((u, i) => ({
  id: "Q-" + (i + 1), text: u.gap, close: u.close, gate: i < 4 ? (i === 2 ? "G2" : "G1") : "G1",
  status: "Blocked", why: "Needs BCG internal data or access.",
}));

export const VIEW_LABEL = {
  today: "Today", brief: "Decision brief", research: "Research & frameworks", workday: "Workday friction", outcomes: "Outcomes", finder: "Tool finder", rooms: "Room readiness",
  handoff: "Case handoff", support: "Support in flow", interop: "Interoperability", waves: "Wave planner", scorecard: "Scorecard", claims: "Claim ledger",
  caseplan: "Case plan", leadership: "Service leadership", supportops: "Support operations", sources: "Sources", questions: "Open questions", gates: "Decision gates",
};
