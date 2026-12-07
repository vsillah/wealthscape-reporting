// Author's outside-in framework. Values are either drawn from the existing
// fixture/public-source register or explicitly left unassessed.
export const PAIN_TRACE = [
  { steps: [3, 4, 7], outcomes: [11, 9, 17], route: "workday", move: 2, resolution: "Map handoffs across device, room and support owners." },
  { steps: [7], outcomes: [11, 17], route: "support", move: 2, resolution: "Keep recovery inside the task with a named support owner." },
  { steps: [3, 4, 5], outcomes: [9, 14], route: "rooms", move: 2, resolution: "Check the room before the client moment and expose the next fix." },
  { steps: [1, 2, 8], outcomes: [3, 13], route: "handoff", move: 2, resolution: "Carry decisions, owners and prior work into the joining brief." },
  { steps: [2, 5], outcomes: [1, 2, 16], route: "finder", move: 1, resolution: "Show review and reuse signals before another tool is built." },
  { steps: [6, 8], outcomes: [15, 19], route: "scorecard", move: 3, resolution: "Read experience and cost together before sequencing investment." },
];

export const MARKET_QUADRANTS = [
  { id: "scale", title: "Addressable scale", axis: "Reach / unassessed · Momentum / unassessed", value: "Unassessed", basis: "Blocked", finding: "No defensible BCG workplace spend or addressable-market denominator is in this packet.", source: "Internal budget and estate baseline needed", route: "questions" },
  { id: "adoption", title: "AI adoption", axis: "Reach / high · Growth / unassessed", value: "90%+", basis: "Public", finding: "BCG publicly reports high AI use. This is adoption context, not a meeting-tool market-size estimate.", source: "BCG as client zero · 11 Nov 2026", sourceKey: "clientZero", route: "brief" },
  { id: "reuse", title: "Reuse pressure", axis: "Volume / high · Growth / unassessed", value: "45k", basis: "Public", finding: "BCG reports roughly 45,000 custom GPTs and notes duplicate, hard-to-reuse solutions. The figure is not durable applications or market revenue.", source: "BCG as client zero · 11 Nov 2026", sourceKey: "clientZero", route: "finder" },
  { id: "value", title: "Value conversion", axis: "Opportunity / directional · Growth / unassessed", value: "66%", basis: "Public · cross-company", finding: "A cross-company BCG survey says many frontline employees get little guidance on saved time. It is not BCG-specific telemetry.", source: "AI at Work 2026 · 3 Jun 2026", sourceKey: "aiAtWork", route: "scorecard" },
];

export function outcomeQuadrant(outcome) {
  if (outcome.imp >= 8.5 && outcome.sat < 5) return "underserved";
  if (outcome.imp >= 8.5) return "table";
  if (outcome.sat < 5) return "explore";
  return "watch";
}

export const OPPORTUNITY_QUADRANTS = [
  { id: "underserved", title: "Underserved opportunity", axis: "High importance · lower satisfaction", route: "outcomes" },
  { id: "table", title: "Table stakes", axis: "High importance · higher satisfaction", route: "scorecard" },
  { id: "explore", title: "Lower priority", axis: "Lower importance · lower satisfaction", route: "workday" },
  { id: "watch", title: "Overserved", axis: "Lower importance · higher satisfaction", route: "waves" },
];
