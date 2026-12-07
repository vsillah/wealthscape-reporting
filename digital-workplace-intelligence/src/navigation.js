import { VIEW_LABEL } from "./evidence.js";

// #research remains the legacy entry point; #research/<id> addresses one of
// its 13 sections without changing the existing top-level hash routes.
export const RESEARCH_SECTION_IDS = [
  "summary", "market", "competitors", "capabilities", "pains", "journey",
  "outcomes", "recommendations", "resolution", "roadmap", "governance",
  "marketcontext", "sources",
];

const ALIAS = { tools: "finder", evidence: "claims", plan: "gates", hub: "today" };

export function routeFromHash(hash) {
  const [rawView, rawSection, ...extra] = hash.replace(/^#/, "").split("/");
  const view = ALIAS[rawView] || rawView;
  if (!Object.hasOwn(VIEW_LABEL, view)) return { view: "today", section: null };
  const section = view === "research" && !extra.length && RESEARCH_SECTION_IDS.includes(rawSection) ? rawSection : null;
  return { view, section };
}

export function hashForRoute({ view, section }) {
  return `#${view}${view === "research" && section ? `/${section}` : ""}`;
}
