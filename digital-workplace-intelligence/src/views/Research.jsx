import React, { useEffect, useRef, useState } from "react";
import { AREAS, CUSTOMER_PAINS, GATES, GROUPS, JOB_MAP, MARKET_SIGNALS, OUTCOMES, RECOMMENDATIONS, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST, VIEW_LABEL } from "../evidence.js";
import { ROADMAP_HORIZONS, ROADMAP_ITEMS } from "../researchRoadmap.js";
import { journeyFor } from "../journey.js";
import { oppScore } from "../model.js";
import { RESEARCH_COMPETITORS, RESEARCH_DIMENSIONS } from "../researchCompetitors.js";
import { BEHAVIOR_DIMENSIONS, BEHAVIOR_MODES, GROUP_BEHAVIOR_MODES, PERSONA_BEHAVIOR_MODES, PROFESSIONAL_SOURCES, RESEARCH_POPULATIONS, behaviorRelevance } from "../researchBehavior.js";
import { MARKET_BUBBLES, MARKET_QUADRANTS, OPPORTUNITY_QUADRANTS, PAIN_TRACE, RESEARCH_PERSONAS, outcomeQuadrant } from "../researchFramework.js";
import { Arrow, Icon, Info, Label, PersonPortrait, Status, WsHead } from "../ui.jsx";
import { RESEARCH_SECTION_IDS } from "../navigation.js";
import "./Research.css";

const painClaims = CLAIMS.filter((claim) => claim.type === "Hypothesis");
const themes = ["Adoption", "Reuse", "Workflow", "Value"];
// These categories organize existing public statements. They are an author's
// framework, not a vendor score or an assessment of BCG's internal estate.
const signalThemes = ["Adoption", "Reuse", "Adoption", "Workflow", "Value", "Value"];
const researchSignals = { positive: "●", neutral: "○", friction: "▲" };
const capabilityState = (cell) => cell.basis !== "Public" ? "none" : /not established|not proof|not a verified|separate prototype|subject to|eligible|optional/i.test(cell.note) ? "partial" : "full";
function Signal({ state, label, detail }) { return <span className={`research-signal is-${state}`} role="img" aria-label={`${label}: ${detail}`} title={`${label}: ${detail}`} tabIndex="0">{researchSignals[state]}</span>; }
const sections = [
  ["summary", "Executive summary", "scope"],
  ["market", "Market size & growth", "track"],
  ["competitors", "Competitor research", "find"],
  ["capabilities", "Capability gaps", "setup"],
  ["pains", "Customer context", "hypothesis"],
  ["journey", "Job map / user journey", "plan"],
  ["outcomes", "Outcomes & opportunities", "track"],
  ["recommendations", "Recommendations", "check"],
  ["resolution", "Resolution strategy", "handoff"],
  ["roadmap", "Product roadmap", "close"],
  ["governance", "Governance / validation", "blocked"],
  ["marketcontext", "Public context signals", "sourced"],
  ["sources", "Source register", "sourced"],
];
const trace = [
  { title: "Problem frame", basis: "Six untested pain hypotheses", route: "workday", action: "Follow the workday" },
  { title: "Day / job map", basis: "Work-pattern sample journey", route: "today", action: "Open the active day" },
  { title: "Public context", basis: "Public statements with stated scope", route: "brief", action: "Read the decision brief" },
  { title: "Outcome priorities", basis: "Directional importance / satisfaction", route: "outcomes", action: "Inspect outcomes" },
  { title: "Tool discovery", basis: "Sample catalog and reuse check", route: "finder", action: "Try the tool finder" },
  { title: "Room readiness", basis: "Sample pre-meeting check", route: "rooms", action: "Open room readiness" },
  { title: "Case context", basis: "Sample joining brief and handoff", route: "handoff", action: "Open case handoff" },
  { title: "Support in flow", basis: "Sample incident recovery", route: "support", action: "Open support" },
  { title: "Investment sequence", basis: "Sample needs-based wave", route: "waves", action: "Open wave planner" },
  { title: "Outcome measurement", basis: "Sample baselines and cost boundary", route: "scorecard", action: "Open scorecard" },
  { title: "Case planning", basis: "Synthetic team-lead case fixture", route: "caseplan", action: "Open Case plan" },
];

// Where to land when the reviewer comes back from a prototype surface or the claim
// ledger. Module-level so it survives this view unmounting; the route stays #research.
let roadmapResume = null;
const ROADMAP_FILTERS = [["all", "All"], ["linked", "Selected hypothesis"], ["blocked", "Blocked"]];
const problemLead = "Case work is fragmented across meeting notes, room status, prior work and ownership handoffs.";
const findingsLead = "Three findings favor a connected workday test.";
const competitorLead = "Comparator tools emphasize meeting capture and follow-through.";
const marketLead = "Adoption and reuse signals point to active demand for help across tools.";
const outcomesLead = "Meeting-to-decision and room-readiness jobs lead the current priorities.";
const recommendationLead = "Establish one continuous case thread from meeting context through the next decision.";
const riskLead = "Public descriptions, synthetic scenarios and estimates, plus unassessed internal baselines and integration rights, limit what this packet can claim.";
const nextLead = "Validate those evidence gaps before deciding whether to fund, revise or stop the next wave.";
const problemImpacts = [
  ["Case teams", "Spend time rebuilding context and risk losing decisions between tools."],
  ["Conveners", "Carry the burden of proving room and context readiness before the client moment."],
  ["Team leads", "Cannot see whether commitments are ready, owned and moving to the next decision."],
];
const researchLimits = [
  ["Public vendor descriptions", "Cannot establish comparative capability, entitlement or deployment."],
  ["Synthetic journeys and quotes", "Cannot claim observed employee behavior or verbatim testimony."],
  ["Author-estimated scores", "Cannot claim measured outcome priorities."],
  ["Unassessed adoption, cost and market baselines", "Cannot claim ROI, market size or scale funding."],
  ["Unknown integration rights", "Cannot claim implementation feasibility or activation."],
];
const validationSteps = [
  ["Vendor scope", "Verify feature scope and entitlements against the public descriptions."],
  ["Employee behavior", "Observe and interview one group for a working week."],
  ["Outcome priorities", "Have employees score importance and satisfaction."],
  ["Value baseline", "Establish internal adoption, cost and addressable-workflow baselines."],
  ["Integration rights", "Confirm ownership, permissions and review accountability."],
];

function ProblemImpacts() { return <ul className="research-problem-impacts">{problemImpacts.map(([role, impact]) => <li key={role}><strong>{role}:</strong> {impact}</li>)}</ul>; }
function ResearchLimits() { return <ul className="research-decision-list research-limit-list">{researchLimits.map(([basis, limit]) => <li key={basis}><strong>{basis}:</strong> {limit}</li>)}</ul>; }
function ValidationSteps() { return <ol className="research-decision-list research-step-list">{validationSteps.map(([basis, action]) => <li key={basis}><strong>{basis}:</strong> {action}</li>)}</ol>; }
function ValidationPairs() { return <ol className="research-validation-pairs">{researchLimits.map(([basis, limit], index) => <li key={basis}><span><strong>{basis}:</strong> {limit}</span><span><strong>{validationSteps[index][0]}:</strong> {validationSteps[index][1]}</span></li>)}</ol>; }

function SectionTitle({ id, caption, finding, topline, children }) {
  const n = sections.findIndex(([key]) => key === id);
  const [, title, icon] = sections[n];
  return <div className="research-section-head"><span className="research-section-icon"><Icon k={icon} size={20} /></span><div><span className="crumb">{String(n + 1).padStart(2, "0")} / Research chain</span><h2>{title} <Info label={`${title}: research details`}><span>{caption}</span>{topline && <span>Topline: {topline}</span>}{finding && <span>Finding: {finding}</span>}<span>Evidence boundary: inspect the source, estimate, hypothesis, or sample labels below before treating this as validated.</span></Info></h2>{topline ? <p className="research-finding">{topline}</p> : <><p>{caption}</p>{finding && <p className="research-finding"><b>Finding</b> {finding}</p>}</>}</div>{children}</div>;
}

function RouteButton({ go, route, children, primary = false }) {
  return <button className={`btn small${primary ? " primary" : ""}`} onClick={() => go(route)}>{children}<Arrow /></button>;
}

function SectionLink({ id, jump, origin, children }) {
  return <button className="link" onClick={() => jump(sections.findIndex(([key]) => key === id), origin)}>{children} <Arrow /></button>;
}

function Plot({ kind, points, selectedId, onSelect, axisX, axisY }) {
  const isMarket = kind === "market";
  return <div className={`research-plot research-${kind}-plot`} role="group" aria-label={`${kind === "market" ? "Directional market context" : "Estimated outcome opportunity"} bubble chart`}>
    <div className="research-plot-area">
      <span className="research-zone top left">{isMarket ? "Potential reach · unverified" : "Underserved opportunity"}</span>
      <span className="research-zone top right">{isMarket ? "Adoption context" : "Table stakes"}</span>
      <span className="research-zone bottom left">{isMarket ? "Scale unassessed" : "Lower priority"}</span>
      <span className="research-zone bottom right">{isMarket ? "Reuse volume context" : "Overserved"}</span>
      {points.map((point) => <button key={point.id} type="button" className="research-bubble" style={{ left: `${point.x}%`, bottom: `${point.y}%`, width: point.size, height: point.size }} data-muted={selectedId !== point.id || undefined} aria-pressed={selectedId === point.id} aria-label={`Inspect ${point.label}; ${point.detail}`} onClick={() => onSelect(point.id)}><span>{point.short}</span></button>)}
    </div>
    <span className="research-plot-y">{axisY} ↑</span><span className="research-plot-x">{axisX} →</span>
  </div>;
}

function Cascade({ painIndex, painPath, painOutcomes, painMove, onNavigate, onEvidence }) {
  return <div className="research-chain" aria-label={`Trace from hypothesis H${painIndex + 1} to validation`}><span><small>Hypothesis</small><b>H{painIndex + 1}</b></span><span><small>Job step</small><b>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" / ")}</b></span><span><small>Outcome</small><b>{painOutcomes.map((o) => `O${o.n}`).join(" / ")}</b></span><span><small>Move</small><b>R{painMove.n}</b></span><button onClick={() => onNavigate(painPath.route)}><small>Prototype</small><b>{painPath.route} →</b></button><button onClick={onEvidence}><small>Validate</small><b>Claim →</b></button></div>;
}

export default function Research({ ctx, routeSection, routeGovernanceOrigin, onSectionNavigate }) {
  const { group, go, focus, setFocus } = ctx;
  const [painIndex, setPainIndex] = useState(0);
  const [stepId, setStepId] = useState("plan");
  const [signalIndex, setSignalIndex] = useState(0);
  const [activeSection, setActiveSection] = useState(() => Math.max(0, RESEARCH_SECTION_IDS.indexOf(routeSection)));
  const [competitorId, setCompetitorId] = useState("zoom");
  const [dimensionId, setDimensionId] = useState("capture");
  const [competitorView, setCompetitorView] = useState("map");
  const [matrixScroll, setMatrixScroll] = useState({ left: false, right: false });
  const matrixRef = useRef(null);
  const updateMatrixScroll = () => { const node = matrixRef.current; if (node) setMatrixScroll({ left: node.scrollLeft > 1, right: node.scrollLeft + node.clientWidth < node.scrollWidth - 1 }); };
  useEffect(() => { updateMatrixScroll(); window.addEventListener("resize", updateMatrixScroll); return () => window.removeEventListener("resize", updateMatrixScroll); }, [competitorView]);
  const [marketId, setMarketId] = useState("scale");
  const [marketView, setMarketView] = useState("map");
  const [opportunityId, setOpportunityId] = useState("underserved");
  const [allSteps, setAllSteps] = useState(false);
  const [roadmapId, setRoadmapId] = useState("P1");
  const [roadmapFilter, setRoadmapFilter] = useState("all");
  const [returnTo, setReturnTo] = useState(null);
  const [governanceOrigin, setGovernanceOrigin] = useState("risks");
  const [inspectedModeId, setInspectedModeId] = useState(null);
  useEffect(() => setInspectedModeId(null), [group]);
  const [professionalSourceId, setProfessionalSourceId] = useState(PROFESSIONAL_SOURCES[0].id);
  const panels = useRef({});
  const nav = useRef(null);
  const jump = (index, origin) => {
    if (index < 0 || index >= sections.length) return;
    const id = sections[index][0];
    const leadOrigin = origin === "next" ? "next" : "risks";
    setActiveSection(index);
    if (id === "governance") setGovernanceOrigin(leadOrigin);
    onSectionNavigate(id, { origin: leadOrigin });
    panels.current[id]?.scrollIntoView({ block: "start", behavior: "instant" });
  };
  const previousRouteSection = useRef(routeSection);
  useEffect(() => {
    const wasSection = previousRouteSection.current;
    previousRouteSection.current = routeSection;
    if (routeSection) {
      setActiveSection(RESEARCH_SECTION_IDS.indexOf(routeSection));
      if (routeSection === "governance") setGovernanceOrigin(routeGovernanceOrigin === "next" ? "next" : "risks");
      const frame = requestAnimationFrame(() => panels.current[routeSection]?.scrollIntoView({ block: "start", behavior: "instant" }));
      return () => cancelAnimationFrame(frame);
    }
    if (wasSection) {
      setActiveSection(0);
      window.scrollTo(0, 0);
    }
  }, [routeSection, routeGovernanceOrigin]);
  useEffect(() => {
    const update = () => {
      const navBottom = nav.current?.getBoundingClientRect().bottom || 0;
      const edge = Math.max(145, navBottom + 22);
      let current = 0;
      sections.forEach(([id], index) => { if (panels.current[id]?.getBoundingClientRect().top <= edge) current = index; });
      setActiveSection(current);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const activeGroup = GROUPS.find((item) => item.id === group);
  const journey = journeyFor(group);
  const step = journey.steps.find((item) => item.id === stepId);
  const signal = MARKET_SIGNALS[signalIndex];
  const source = SOURCE_LIST.find((item) => item.key === signal.source);
  const ranked = activeGroup.outcomes.map((n) => OUTCOMES.find((item) => item.n === n)).sort((a, b) => oppScore(b) - oppScore(a));
  const selected = ranked.find((item) => item.n === focus) || ranked[0];
  const selectedPain = CUSTOMER_PAINS[painIndex];
  const painClaim = painClaims[painIndex];
  const painPath = PAIN_TRACE[painIndex];
  const selectedMarket = MARKET_QUADRANTS.find((item) => item.id === marketId);
  const persona = RESEARCH_PERSONAS[group];
  const currentModeId = GROUP_BEHAVIOR_MODES[group][0];
  const inspectedMode = BEHAVIOR_MODES.find((item) => item.id === (inspectedModeId || currentModeId));
  const professionalSource = PROFESSIONAL_SOURCES.find((item) => item.id === professionalSourceId);
  const professionalPopulation = RESEARCH_POPULATIONS.find((item) => item.id === professionalSource.population);
  const selectedQuadrant = OPPORTUNITY_QUADRANTS.find((item) => item.id === opportunityId);
  const quadrantOutcomes = ranked.filter((item) => outcomeQuadrant(item) === opportunityId);
  const opportunityPoints = ranked.map((item, index) => ({ id: String(item.n), x: Math.min(82, Math.max(18, ((item.sat - 2) / 6) * 100 + (index % 2 ? 7 : -7))), y: Math.min(78, Math.max(22, ((item.imp - 7.5) / 2.3) * 100 + (index % 3 - 1) * 10)), size: `${28 + Math.round(oppScore(item) * 1.2)}px`, label: `Outcome O${item.n}`, detail: `importance ${item.imp}, satisfaction ${item.sat}, estimated opportunity ${oppScore(item).toFixed(1)}; plotted position is offset for legibility`, short: `O${item.n}` }));
  const marketPoints = MARKET_BUBBLES.map((point) => { const item = MARKET_QUADRANTS.find((entry) => entry.id === point.id); return { ...point, size: `${point.weight ? 36 + point.weight * 14 : 36}px`, label: item.title, detail: `${item.value}; ${item.basis}; plotted position and size are illustrative`, short: point.id === "scale" ? "?" : point.id === "adoption" ? "A" : point.id === "reuse" ? "R" : "V" }; });
  const selectedOutcomePath = PAIN_TRACE.find((path) => path.outcomes.includes(selected.n));
  const stepPainIndices = PAIN_TRACE.map((path, index) => path.steps.includes(step.n) ? index : null).filter((index) => index !== null);
  const painOutcomes = painPath.outcomes.map((n) => OUTCOMES.find((item) => item.n === n));
  const painMove = RECOMMENDATIONS.find((item) => item.n === painPath.move);
  const outcomeEstimateClaim = CLAIMS.find((claim) => claim.type === "Estimate" && claim.text.includes("Importance and satisfaction"));
  const selectPain = (index) => { setPainIndex(index); setStepId(journey.steps[PAIN_TRACE[index].steps[0] - 1].id); const match = PAIN_TRACE[index].outcomes.find((n) => activeGroup.outcomes.includes(n)); if (match) setFocus(match); };
  const selectStep = (item) => { setStepId(item.id); const linked = PAIN_TRACE.findIndex((path) => path.steps.includes(item.n)); if (linked >= 0) { setPainIndex(linked); const match = PAIN_TRACE[linked].outcomes.find((n) => activeGroup.outcomes.includes(n)); if (match) setFocus(match); } };
  const selectOutcome = (item) => { setFocus(item.n); setOpportunityId(outcomeQuadrant(item)); const linked = PAIN_TRACE.findIndex((path) => path.outcomes.includes(item.n)); if (linked >= 0) setPainIndex(linked); };
  const evidence = (ids) => ctx.seeEvidence(ids);
  const competitor = RESEARCH_COMPETITORS.find((item) => item.id === competitorId);
  const dimension = RESEARCH_DIMENSIONS.find((item) => item.id === dimensionId);
  const competitorCell = competitor.cells[dimensionId];
  const panel = (id) => (node) => { panels.current[id] = node; };
  // ── Product roadmap ──
  const sectionIndex = (id) => sections.findIndex(([key]) => key === id);
  const roadmapItem = ROADMAP_ITEMS.find((item) => item.id === roadmapId);
  const itemGate = (item) => GATES.find((gate) => gate.id === ROADMAP_HORIZONS.find((h) => h.id === item.horizon).gate);
  const itemEvidence = (item) => item.evidence || CUSTOMER_PAINS[item.pain].test;
  const itemShown = (item) => roadmapFilter === "all" || (roadmapFilter === "blocked" ? !!item.blocked : item.pain === painIndex);
  const roadmapGate = itemGate(roadmapItem);
  const roadmapOutcomes = roadmapItem.outcomes.map((n) => OUTCOMES.find((item) => item.n === n));
  const roadmapShown = ROADMAP_ITEMS.filter(itemShown);
  // Leave for a prototype surface or the ledger, and come back to this item.
  const leaveRoadmap = (route) => { roadmapResume = roadmapId; go(route, { back: "research" }); };
  const roadmapEvidence = (ids) => { roadmapResume = roadmapId; evidence(ids); };
  // Jump to another research section and keep a way back to this item.
  const fromRoadmap = (id, prepare) => { if (prepare) prepare(); setReturnTo(roadmapId); jump(sectionIndex(id)); };
  const backToRoadmap = () => { setRoadmapId(returnTo); setReturnTo(null); jump(sectionIndex("roadmap")); };
  useEffect(() => {
    if (!roadmapResume) return;
    setRoadmapId(roadmapResume); roadmapResume = null;
    const frame = requestAnimationFrame(() => jump(sectionIndex("roadmap")));
    return () => cancelAnimationFrame(frame);
  }, []);

  return <div className="ws research">
    <WsHead crumb="Understand / Research" title="Research & frameworks" desc="How a workday problem becomes an outcome, a prototype response and a validation decision.">
      <Label>Outside-in framework</Label>
    </WsHead>
    <nav className="research-navigation" ref={nav} aria-label="Research section navigation"><label>Jump to section<select value={activeSection} onChange={(event) => jump(Number(event.target.value))}>{sections.map(([id, label], index) => <option key={id} value={index}>{index + 1}. {label}</option>)}</select></label>{returnTo && <button className="btn small research-return" onClick={backToRoadmap}><span aria-hidden="true">←</span> Back to roadmap · {returnTo}</button>}<div className="research-paging"><button disabled={activeSection === 0} onClick={() => jump(activeSection - 1)}>← Previous</button><span className="num">{activeSection + 1} / {sections.length}</span><button disabled={activeSection === sections.length - 1} onClick={() => jump(activeSection + 1)}>Next →</button></div></nav>
    {returnTo && <button className="btn small primary research-return-float" onClick={backToRoadmap}><span aria-hidden="true">←</span> Back to roadmap · {returnTo}</button>}
    <section className="card research-section research-executive" id="research-summary" ref={panel("summary")} aria-label="Executive summary">
      <SectionTitle id="summary" caption="Proposed decision · confidence: directional. Public context and synthetic fixtures require validation." finding="Validate one cross-tool workday path with one group and one outcome before funding broader automation." />
      <div className="research-executive-grid">
        <article data-summary="problem"><span className="cap-l">01 / Problem</span><h3>Problem statement</h3><p>{problemLead}</p><ProblemImpacts /><SectionLink id="pains" jump={jump}>Inspect problem statement</SectionLink></article>
        <article data-summary="findings"><span className="cap-l">02 / Evidence</span><h3>Objectives / key research findings</h3><p>{findingsLead}</p><div className="research-summary-findings"><div><b>Competitor research</b><span>{competitorLead} That strengthens the case for testing a continuous case thread instead of another capture feature.</span><SectionLink id="competitors" jump={jump}>Inspect comparison</SectionLink></div><div><b>Market context</b><span>{marketLead} That supports a review-gated automation pilot before expansion.</span><SectionLink id="market" jump={jump}>Inspect market limits</SectionLink></div><div><b>Outcome priorities</b><span>{outcomesLead} That strengthens a standard readiness and handoff pattern around one case moment.</span><SectionLink id="outcomes" jump={jump}>Inspect outcome map</SectionLink></div></div></article>
        <article data-summary="recommendations"><span className="cap-l">03 / Decision</span><h3>Recommendations</h3><p>{recommendationLead}</p><div className="research-summary-findings"><div><b>Establish one continuous case thread</b><span>Carry meeting context through the next decision so teams retain ownership and prior work between tools.</span></div><div><b>Standardize meeting readiness and handoff</b><span>Make room and context preparation, decisions and next actions explicit and repeatable.</span></div><div><b>Pilot review-gated automation</b><span>Set outcome and adoption baselines first, then expand only where quality, ownership and value are demonstrated.</span></div></div><SectionLink id="recommendations" jump={jump}>Inspect recommendations</SectionLink></article>
        <article data-summary="risks"><span className="cap-l">04 / Boundary</span><h3>Risks / assumptions</h3><p>{riskLead}</p><ResearchLimits /><div className="research-summary-links"><SectionLink id="governance" jump={jump} origin="risks">Validation dependencies</SectionLink><SectionLink id="sources" jump={jump}>Source register</SectionLink></div></article>
        <article data-summary="next"><span className="cap-l">05 / Action</span><h3>Next steps</h3><p>{nextLead}</p><ValidationSteps /><div className="research-summary-links"><SectionLink id="governance" jump={jump} origin="next">Open validation gates</SectionLink><SectionLink id="roadmap" jump={jump}>Review decision sequence</SectionLink></div></article>
      </div>
    </section>
    <div className="research-key" aria-label="Evidence key">
      <span><Status>Sourced</Status> Public, scoped</span><span><Status>Hypothesis</Status> Untested</span><span><Status>Estimate</Status> Directional</span><span><Status>Sample</Status> Illustrative</span><span><span className="research-derived">Derived</span> Author's framework</span><span><Status>Blocked</Status> Internal evidence needed</span>
    </div>

    <section className="card research-section" id="research-market" ref={panel("market")}><SectionTitle id="market" caption="Adoption, reuse and value signals plotted as directional context." topline={marketLead}><Status>Estimate</Status></SectionTitle>
      <div className="research-switch" role="group" aria-label="Market presentation"><button aria-pressed={marketView === "map"} onClick={() => setMarketView("map")}>Bubble map</button><button aria-pressed={marketView === "list"} onClick={() => setMarketView("list")}>Context list</button></div>
      {marketView === "map" ? <Plot kind="market" points={marketPoints} selectedId={marketId} onSelect={setMarketId} axisX="Relative reach proxy" axisY="Momentum question" /> : <div className="research-market-list" role="group" aria-label="Directional market context list">{MARKET_QUADRANTS.map((item) => <button key={item.id} aria-pressed={marketId === item.id} onClick={() => setMarketId(item.id)}><b>{item.title}</b><strong>{item.value}</strong><small>{item.basis}</small></button>)}</div>}
      <p className="research-plot-legend"><span className="research-legend-bubble" aria-hidden="true" /> Bubble size and position are illustrative ordinal emphasis, not comparable volume or growth. A = adoption, R = reuse, V = value; ? = unassessed. Raw values and sources appear in the inspector.</p>
      <div className="research-inspector research-framework-inspector" aria-live="polite"><div><span className="cap-l">{selectedMarket.basis} · {selectedMarket.axis}</span><h3>{selectedMarket.title} · {selectedMarket.value}</h3><p>{selectedMarket.finding}</p><span className="research-source-line">{selectedMarket.sourceKey ? <a href={SOURCES[selectedMarket.sourceKey].url} target="_blank" rel="noreferrer">{selectedMarket.source} ↗</a> : selectedMarket.source}</span><small>Limitation: these values are not a comparable market-size or growth series. Internal spend, denominators and trend baselines are unassessed.</small></div><RouteButton go={go} route={selectedMarket.route}>Inspect next step</RouteButton></div>
    </section>

    <section className="card research-section" id="research-competitors" ref={panel("competitors")}>
      <SectionTitle id="competitors" caption="Meeting and communication tools placed against the jobs this prototype explores." topline={competitorLead}><Label kind="src">Public positioning</Label></SectionTitle>
      <div className="research-evidence-cards" aria-label="Competitor evidence cards"><article><Icon k="transcript" size={18} /><span className="cap-l">Signal · public feature description</span><b>Capture is established</b><span>Context: Zoom, Teams, Meet and Slack describe recap or notes features.</span><span>Finding: capture appears across the peer set. Implication: test downstream case continuity.</span><a href={RESEARCH_COMPETITORS[0].cells.capture.source.url} target="_blank" rel="noreferrer">Zoom source ↗</a></article><article><Icon k="setup" size={18} /><span className="cap-l">Signal · scoped room support</span><b>Room signals vary</b><span>Context: Zoom and Teams describe room capabilities; other cells remain unassessed.</span><span>Finding: room readiness is a separate operating question. Implication: validate the pre-meeting check.</span><a href={RESEARCH_COMPETITORS[1].cells.rooms.source.url} target="_blank" rel="noreferrer">Teams Rooms source ↗</a></article><article><Icon k="handoff" size={18} /><span className="cap-l">Signal · capability gap hypothesis</span><b>Case continuity to test</b><span>Context: public feature pages describe parts of follow-through.</span><span>Finding: one case-level decision thread is unverified. Implication: inspect the review-gated Case plan response.</span><a href={RESEARCH_COMPETITORS[2].cells.actions.source.url} target="_blank" rel="noreferrer">Meet source ↗</a></article></div>
      <p className="research-note">Outside-in, vendor-described positioning only. A marked cell is not a verified integration, feature entitlement or BCG-stack assessment. “Not mapped” means unassessed, not absent.</p>
      <div className="research-switch" role="group" aria-label="Competitor view"><button aria-pressed={competitorView === "map"} onClick={() => setCompetitorView("map")}>Capability map</button><button aria-pressed={competitorView === "cards"} onClick={() => setCompetitorView("cards")}>Reference cards</button></div>
      {competitorView === "map" ? <><div className="research-matrix-controls" aria-label="Capability matrix horizontal scroll controls"><span>{matrixScroll.left || matrixScroll.right ? "Scroll to compare all capabilities" : "All capability columns visible"}</span><button type="button" disabled={!matrixScroll.left} onClick={() => matrixRef.current?.scrollBy({ left: -300, behavior: "smooth" })} aria-label="Scroll capability matrix left">←</button><button type="button" disabled={!matrixScroll.right} onClick={() => matrixRef.current?.scrollBy({ left: 300, behavior: "smooth" })} aria-label="Scroll capability matrix right">→</button></div><div className="research-competitor-scroll" ref={matrixRef} onScroll={updateMatrixScroll} role="region" tabIndex={0} aria-label="Selectable public competitor capability matrix; use the scroll controls or scroll horizontally on narrow screens"><div className="research-competitor-matrix"><div className="research-competitor-heading">Public reference</div>{RESEARCH_DIMENSIONS.map((item) => <div className="research-competitor-heading" key={item.id}><Icon k={item.icon} size={15} />{item.short}</div>)}{RESEARCH_COMPETITORS.map((item) => <React.Fragment key={item.id}><div className="research-competitor-name"><b>{item.name}</b><small>{item.focus}</small></div>{RESEARCH_DIMENSIONS.map((d) => { const c = item.cells[d.id]; return <button key={d.id} className="research-competitor-cell" aria-pressed={competitorId === item.id && dimensionId === d.id} data-basis={c.basis} title={`${c.label}: ${c.note} Basis: ${c.basis}`} aria-label={`${item.name}, ${d.label}: ${capabilityState(c)} Harvey Ball. ${c.note} Basis: ${c.basis}`} onClick={() => { setCompetitorId(item.id); setDimensionId(d.id); }}><span className={`research-harvey is-${capabilityState(c)}`} aria-hidden="true" /></button>; })}</React.Fragment>)}</div></div></> : <div className="research-competitor-cards" role="group" aria-label="Competitor references">{RESEARCH_COMPETITORS.map((item) => <button key={item.id} aria-pressed={competitorId === item.id} onClick={() => setCompetitorId(item.id)}><b>{item.name}</b><span>{item.focus}</span><small>{Object.values(item.cells).filter((c) => c.basis === "Public").length} scoped public cells</small></button>)}</div>}
      <p className="research-signal-legend"><span className="research-harvey is-full" /> Full: direct public description <span className="research-harvey is-partial" /> Partial: scoped or adjacent <span className="research-harvey is-none" /> None: unassessed, not absent. Focus a cell for detail.</p>
      <div className="research-inspector research-competitor-detail" aria-live="polite"><div><span className="cap-l">{competitor.name} · {dimension.label} · {competitorCell.basis}</span><h3>{competitorCell.label}</h3><p>{competitorCell.note}</p><div className="research-source-line">{competitorCell.source ? <a href={competitorCell.source.url} target="_blank" rel="noreferrer">{competitorCell.source.label} ↗</a> : <span>Evidence pending · next step: inspect the vendor's published scope</span>}{competitorCell.source && <small>Checked {competitorCell.source.checked}</small>}</div></div><RouteButton go={go} route={competitorCell.route}>Open {competitorCell.route === "today" ? "Today" : competitorCell.route}</RouteButton></div>
      <div className="research-competitor-handoffs"><b>Prototype response</b><button className="link" onClick={() => go("today")}>Today / relationship context <Arrow /></button><button className="link" onClick={() => go("today")}>Today / tool connections <Arrow /></button><button className="link" onClick={() => go("rooms")}>Room readiness <Arrow /></button><button className="link" onClick={() => go("brief")}>Decision brief <Arrow /></button><button className="link" onClick={() => go("caseplan")}>Case plan <Arrow /></button><button className="link" onClick={() => go("outcomes")}>Outcomes <Arrow /></button></div>
    </section>

    <section className="card research-section" id="research-capabilities" ref={panel("capabilities")}><SectionTitle id="capabilities" caption="Discovery gaps framed from the public comparison. No internal stack audit has been performed." finding="The proposed opportunity is an inspectable path from meeting evidence to a reviewed case decision." /><div className="research-gap-map">{RESEARCH_DIMENSIONS.map((item) => <button key={item.id} aria-pressed={dimensionId === item.id} onClick={() => { setDimensionId(item.id); jump(1); }}><Icon k={item.icon} size={19} /><b>{item.label}</b><span>{RESEARCH_COMPETITORS.filter((c) => c.cells[item.id].basis === "Public").length} public references · inspect</span></button>)}</div></section>

    <section className="card research-section" id="research-pains" ref={panel("pains")}>
      <SectionTitle id="pains" caption="Six hypotheses from the current discovery frame. Select one to see the test and its prototype handoff." topline={problemLead}><Status>Hypothesis</Status></SectionTitle>
      <div className="research-persona-context">
        <article className="research-persona" aria-label={`Synthetic persona ${persona.name}`}><PersonPortrait name={persona.name} src={persona.portrait} size="md" /><div><span className="cap-l">Synthetic persona · {activeGroup.name}</span><h3>{persona.name}</h3><p>{persona.role}</p></div><dl><dt>Job</dt><dd>{persona.job}</dd><dt>Need</dt><dd>{persona.need}</dd><dt>Behavior modes</dt><dd>{PERSONA_BEHAVIOR_MODES[persona.name].map((id) => BEHAVIOR_MODES.find((item) => item.id === id).name).join(" · ")} · illustrative</dd><dt>Evidence basis</dt><dd>Existing sample journey and pain hypotheses; no interview</dd></dl><button className="link" onClick={() => { selectPain(persona.pain); jump(sections.findIndex(([id]) => id === "journey")); setStepId(journey.steps[persona.step - 1].id); }}>Inspect linked journey step <Arrow /></button></article>
        <div className="research-persona-quotes"><span className="cap-l">Illustrative quote cards · synthesized from this research packet, not transcripts</span><article><blockquote>“{persona.quote}”</blockquote><small>{persona.name} · synthetic scenario voice</small></article><article><blockquote>“{selectedPain.pain}”</blockquote><small>H{painIndex + 1} · hypothesis recast as a scenario statement; no direct participant quote</small></article></div>
      </div>
      <div className="research-behavior-head"><div><span className="cap-l">Behavior framework · author mapping</span><h3>Persona = who · Behavior mode = how work progresses <Info label="Behavior framework details"><span>Modes are proposed work patterns, not job titles or measured workload. A persona may appear in several modes. The selected work pattern remains the journey cohort.</span></Info></h3></div><span className="research-mode-current">{activeGroup.name} → {BEHAVIOR_MODES.find((item) => item.id === currentModeId).name}</span></div>
      <div className="research-behavior-scroll" role="region" tabIndex={0} aria-label="Behavior mode relevance matrix; scroll horizontally to inspect all dimensions"><div className="research-behavior-grid" role="group" aria-label="Illustrative behavioral dimensions"><span className="research-behavior-corner">Mode / relevance</span>{BEHAVIOR_DIMENSIONS.map((dimension) => <span key={dimension.id} className="research-behavior-column" title={dimension.label}>{dimension.label}</span>)}{BEHAVIOR_MODES.map((mode) => <React.Fragment key={mode.id}><button className="research-mode-select" aria-pressed={inspectedMode.id === mode.id} onClick={() => setInspectedModeId(mode.id)}>{mode.name}</button>{BEHAVIOR_DIMENSIONS.map((dimension) => { const relevance = behaviorRelevance(mode, dimension.id); return <button key={dimension.id} className="research-mode-cell" data-relevance={relevance} aria-pressed={inspectedMode.id === mode.id} title={`${mode.name} · ${dimension.label}: ${relevance} framework relevance; not a measured workload`} aria-label={`Inspect ${mode.name}, ${dimension.label}: ${relevance} framework relevance`} onClick={() => setInspectedModeId(mode.id)}><span aria-hidden="true" /></button>; })}</React.Fragment>)}</div></div>
      <div className="research-behavior-foot"><span>● Core · ◐ Adjacent · ○ Unmapped / unassessed</span><span>Scroll to compare all seven dimensions →</span></div>
      <div className="research-inspector research-behavior-detail" aria-live="polite"><div><span className="cap-l">Selected behavior mode · illustrative, not a population score</span><h3>{inspectedMode.name}</h3><p>{inspectedMode.description}.</p><small>Core dimensions: {inspectedMode.core.map((id) => BEHAVIOR_DIMENSIONS.find((item) => item.id === id).label).join(" · ")}. Current group mapping: {activeGroup.name} → {BEHAVIOR_MODES.find((item) => item.id === currentModeId).name}.</small></div><button className="link" onClick={() => jump(sections.findIndex(([id]) => id === "sources"))}>Inspect source populations <Arrow /></button></div>
      <Cascade painIndex={painIndex} painPath={painPath} painOutcomes={painOutcomes} painMove={painMove} onNavigate={go} onEvidence={() => evidence([painClaim.id])} />
      <div className="research-split">
        <div className="research-pains" role="group" aria-label="Pain-point hypotheses">
          {CUSTOMER_PAINS.map((item, index) => <button key={item.pain} className="research-pain" aria-pressed={painIndex === index} onClick={() => selectPain(index)}><span className="research-number num">H{index + 1}</span><span>{item.pain}</span></button>)}
        </div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Hypothesis H{painIndex + 1} · confidence low</span><h3>{selectedPain.pain}</h3><dl><dt>Next validation</dt><dd>{selectedPain.test}</dd><dt>Journey touchpoints</dt><dd>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" → ")}</dd><dt>Prototype handoff</dt><dd>{painClaim.usedIn.map((route) => <button className="research-text-link" key={route} onClick={() => go(route)}>{route} <Arrow /></button>)}</dd></dl><button className="link" onClick={() => evidence([painClaim.id])}>Inspect claim and provenance <Arrow /></button></div>
      </div>
    </section>

    <section className="card research-section" id="research-journey" ref={panel("journey")}>
      <SectionTitle id="journey" caption={`Active sample journey: ${activeGroup.name}. Change work pattern above to compare a different path.`} finding="The same eight job steps take a different route for each work pattern."><Status>Sample</Status></SectionTitle>
      <div className="research-journey-toolbar"><span>● On path · ▲ Hypothesis friction · ○ Available</span><button className="chip" aria-pressed={allSteps} onClick={() => setAllSteps(!allSteps)}>{allSteps ? "Active group path" : "All phases"}</button></div>
      <div className="research-journey" role="group" aria-label={`${activeGroup.name} journey steps`}>
        {journey.steps.map((item) => <button key={item.id} className="research-step" data-on={item.on || undefined} data-muted={!allSteps && !item.on || undefined} data-pain={painPath.steps.includes(item.n) || undefined} aria-pressed={stepId === item.id} onClick={() => selectStep(item)}><span className="research-step-icon"><Icon k={item.id} size={17} /></span><small className="num">{item.n} / {item.on ? "On path" : "Available"}</small><b>{item.label}</b>{painPath.steps.includes(item.n) && <small className="research-step-pain">▲ H{painIndex + 1}</small>}</button>)}
      </div>
      <p className="research-signal-legend">● On path · ○ Available · ▲ Selected hypothesis friction. Focus a marker for detail.</p><div className="research-swimlane" aria-label="Illustrative journey ownership and friction"><div><b>Work / client moment</b>{journey.steps.map((item) => <span key={item.id}>{item.short}</span>)}</div><div><b>Operations signal</b>{journey.steps.map((item) => <span key={item.id} data-pain={painPath.steps.includes(item.n) || undefined}><Signal state={painPath.steps.includes(item.n) ? "friction" : item.on ? "positive" : "neutral"} label={`${item.label} operations signal`} detail={painPath.steps.includes(item.n) ? `H${painIndex + 1}: ${selectedPain.pain}` : item.fshort || "No selected hypothesis friction"} /></span>)}</div><div><b>Owner / handoff</b>{journey.steps.map((item) => <span key={item.id}>{item.on ? "Active group path" : "Available step"}</span>)}</div></div>
      <div className="research-journey-detail" aria-live="polite"><div><span className="cap-l">{activeGroup.name} · Step {step.n}</span><h3>{step.short}</h3><p>{step.goal}. {step.task}</p><div className="research-step-links"><span>State: {step.friction || stepPainIndices.length ? "Friction hypothesis" : step.on ? "On active path" : "Available step"}</span><span>Owner / handoff: {step.on ? activeGroup.name : "Group owner to validate"}</span><span>Linked hypotheses: {stepPainIndices.map((index) => `H${index + 1}`).join(", ") || "none mapped"}</span><span>Selected opportunity: {painOutcomes.map((item) => `O${item.n}`).join(", ")}</span><span>Response: {painPath.resolution}</span><span>Evidence needed: {selectedPain.test}</span></div>{painPath.steps.includes(step.n) && <span className="research-friction"><Icon k="hypothesis" size={13} /> H{painIndex + 1} intersects this step</span>}{step.friction && <span className="research-friction"><Icon k="priority" size={13} /> Possible friction: {step.friction}</span>}</div><RouteButton go={go} route={step.view}>Open {step.view === "today" ? "Today" : step.view}</RouteButton></div>
      <Cascade painIndex={painIndex} painPath={painPath} painOutcomes={painOutcomes} painMove={painMove} onNavigate={go} onEvidence={() => evidence([painClaim.id])} />
    </section>

    <section className="card research-section" id="research-outcomes" ref={panel("outcomes")}>
      <SectionTitle id="outcomes" caption={`Top outcomes for ${activeGroup.name}, ranked by the current directional gap formula.`} topline={outcomesLead}><Status>Estimate</Status></SectionTitle>
      <Plot kind="opportunity" points={opportunityPoints} selectedId={String(selected.n)} onSelect={(id) => selectOutcome(ranked.find((item) => item.n === Number(id)))} axisX="Satisfaction proxy" axisY="Importance proxy" />
      <p className="research-plot-legend"><span className="research-legend-bubble" aria-hidden="true" /> Bubble area encodes the estimated opportunity score. High importance ≥ 8.5; lower satisfaction &lt; 5. Author estimates, not employee survey results.</p>
      <div className="research-inspector research-framework-inspector" aria-live="polite"><div><span className="cap-l">Opportunity quadrant · author thresholds</span><h3>{selectedQuadrant.title}</h3><p>{quadrantOutcomes.length ? quadrantOutcomes.map((item) => `O${item.n} ${item.text}`).join(" · ") : "No outcomes for this group fall in this quadrant under the current estimates."}</p><small>Selected O{selected.n} · importance {selected.imp.toFixed(1)} · satisfaction {selected.sat.toFixed(1)} · opportunity {oppScore(selected).toFixed(1)}</small></div><RouteButton go={go} route={selectedQuadrant.route}>Inspect response</RouteButton></div>
      <div className="research-split research-outcome-split"><div className="research-outcomes" role="group" aria-label="Ranked outcomes">{ranked.map((item, index) => <button key={item.n} className="research-outcome" aria-pressed={selected.n === item.n} onClick={() => selectOutcome(item)}><span className="research-rank num">{String(index + 1).padStart(2, "0")}</span><span className="research-outcome-body"><b>{item.text}</b><span className="research-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (oppScore(item) / 20) * 100)}%` }} /></span></span><strong className="num">{oppScore(item).toFixed(1)}</strong></button>)}</div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Outcome {selected.n} · {AREAS[selected.area].short} · author estimate</span><h3>{selected.text}</h3><dl><dt>Importance / satisfaction</dt><dd className="num">{selected.imp.toFixed(1)} / {selected.sat.toFixed(1)} · estimated proxies</dd><dt>Job step</dt><dd>{journey.steps[selected.step - 1].label}</dd><dt>Gap score</dt><dd className="num">{oppScore(selected).toFixed(1)} · importance + (importance − satisfaction)</dd><dt>Painpoint linkage</dt><dd>{PAIN_TRACE.map((path, index) => path.outcomes.includes(selected.n) ? `H${index + 1}` : null).filter(Boolean).join(", ") || "Not mapped"}</dd><dt>UX response</dt><dd>{selectedOutcomePath?.resolution || "Validate the job before selecting a response."}</dd><dt>Prototype coverage</dt><dd>{selectedOutcomePath ? `Illustrative ${selectedOutcomePath.route} response · no live provider` : "No direct prototype route mapped yet"}</dd><dt>Source / basis</dt><dd>Directional author scores; employee survey pending</dd></dl><div className="row"><RouteButton go={go} route="outcomes" primary>Open selected outcome</RouteButton><button className="link" onClick={() => evidence([outcomeEstimateClaim.id])}>Inspect estimate claim <Arrow /></button></div></div>
      </div>
      <div className="research-cascade" aria-live="polite"><span className="cap-l">H{painIndex + 1} · linked outcomes across groups</span><div>{painOutcomes.map((item) => <button key={item.n} onClick={() => { if (activeGroup.outcomes.includes(item.n)) setFocus(item.n); else go("outcomes"); }}>O{item.n} · {item.text}<Arrow /></button>)}</div></div>
    </section>

    <section className="card research-section" id="research-recommendations" ref={panel("recommendations")}>
      <SectionTitle id="recommendations" caption="Three organizational moves. Prototype routes below show possible responses." topline={recommendationLead} />
      <div className="research-recommendations">{RECOMMENDATIONS.map((item) => <article key={item.n} data-related={painPath.move === item.n || undefined}><span className="research-number num">0{item.n}</span><div><h3>{item.title}</h3><p>{item.body}</p><RouteButton go={go} route={item.view === "tools" ? "finder" : item.view}>Open {item.view === "tools" ? "tool finder" : item.view}</RouteButton></div></article>)}</div>
      <div className="research-cascade"><span className="cap-l">H{painIndex + 1} → proposed move {painMove.n}</span><b>{painMove.title}</b><p>{painPath.resolution}</p><RouteButton go={go} route={painMove.view === "tools" ? painPath.route : painMove.view}>Inspect linked response</RouteButton></div>
      <div className="research-competitor-handoffs" aria-label="Prototype responses"><b>Inspect prototype response</b>{[["Today / relationship context","today"],["Tool finder","finder"],["Room readiness","rooms"],["Case handoff","handoff"],["Support in flow","support"],["Wave planner","waves"],["Scorecard","scorecard"],["Case plan","caseplan"]].map(([label,route]) => <button key={route} className="link" onClick={() => go(route)}>{label} <Arrow /></button>)}</div>
    </section>

    <section className="card research-section" id="research-trace" ref={panel("resolution")}>
      <SectionTitle id="resolution" caption="Every research element has a route to inspect. Work pattern and selected outcome travel with you where supported." finding="A research claim is useful here when its prototype response and next validation step are both visible." />
      <div className="research-cascade"><span className="cap-l">Selected chain · H{painIndex + 1}</span><b>{selectedPain.pain}</b><p>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" → ")} → {painOutcomes.map((item) => `O${item.n}`).join(", ")} → {painMove.title}</p><RouteButton go={go} route={painPath.route} primary>Open prototype response</RouteButton></div><div className="research-trace" role="list">{trace.map((item) => <div role="listitem" key={item.title}><div><b>{item.title}</b><span>{item.basis}</span></div><button className="link" onClick={() => go(item.route)}>{item.action} <Arrow /></button></div>)}</div>
    </section>
    <section className="card research-section" id="research-roadmap" ref={panel("roadmap")}>
      <SectionTitle id="roadmap" caption="Proposed sequence. Each horizon ends at an evidence gate; no delivery dates are committed." topline={nextLead}><Label>Proposed sequence</Label></SectionTitle>
      <div className="research-roadmap-bar">
        <div className="research-roadmap-counts" aria-label="Roadmap summary">
          <span><b className="num">{ROADMAP_ITEMS.length}</b> items</span>
          <span><Status sem="sample">{ROADMAP_ITEMS.length} synthetic prototypes</Status></span>
          <span><Status sem="validate">{ROADMAP_ITEMS.filter((item) => !item.blocked).length} need validation</Status></span>
          <span><Status sem="blocked">{ROADMAP_ITEMS.filter((item) => item.blocked).length} blocked</Status></span>
          <span><Status>Not started</Status> <span className="num">0 / {GATES.length}</span> gates passed</span>
        </div>
        <div className="research-switch" role="group" aria-label="Roadmap filter">{ROADMAP_FILTERS.map(([id, label]) => <button key={id} aria-pressed={roadmapFilter === id} onClick={() => setRoadmapFilter(id)}>{id === "linked" ? `H${painIndex + 1} only` : label}</button>)}</div>
      </div>
      <div className="research-roadmap" role="group" aria-label="Roadmap by horizon">
        {ROADMAP_HORIZONS.map((horizon, index) => {
          const gate = GATES.find((item) => item.id === horizon.gate);
          const items = ROADMAP_ITEMS.filter((item) => item.horizon === horizon.id);
          return <div className="research-horizon" key={horizon.id} data-horizon={horizon.id}>
            <div className="research-horizon-head">
              <span className="research-horizon-marker" aria-hidden="true"><Icon k={horizon.icon} size={17} /><i className="num">{index + 1}</i></span>
              <div><h3>{horizon.label}</h3><span>{horizon.intent}</span></div>
            </div>
            <ol className="research-roadmap-items">
              {items.filter(itemShown).map((item) => <li key={item.id}><button type="button" className="research-roadmap-item" aria-pressed={roadmapId === item.id} data-linked={item.pain === painIndex || undefined} onClick={() => setRoadmapId(item.id)} aria-label={`${item.id} ${item.title}. ${item.blocked ? "Blocked" : "Needs validation"}. ${horizon.label} horizon.`}>
                <span className="research-roadmap-icon"><Icon k={item.icon} size={16} /></span>
                <span className="research-roadmap-main"><small className="num">{item.id}</small><b>{item.title}</b>
                  <span className="research-roadmap-trace num">{item.pain !== null ? `H${item.pain + 1}` : "Finding"}{item.outcomes.length ? ` → ${item.outcomes.map((n) => `O${n}`).join(", ")}` : ""} → {VIEW_LABEL[item.route]}</span></span>
                <span className="research-roadmap-status"><Status sem={item.blocked ? "blocked" : "validate"}>{item.blocked ? "Blocked" : "Validate"}</Status></span>
              </button></li>)}
            </ol>
            <button type="button" className="research-gate" onClick={() => leaveRoadmap("gates")} aria-label={`Exit gate ${gate.id}, ${gate.day}, ${gate.phase}. ${gate.status}. Open decision gates.`}>
              <span className="research-gate-mark" aria-hidden="true" /><span><small>Exit gate · {gate.id}</small><b>{gate.day} · {gate.phase}</b></span><Status>{gate.status}</Status>
            </button>
          </div>;
        })}
      </div>
      {roadmapShown.length === 0 && <p className="research-note" role="status">No roadmap item answers H{painIndex + 1} directly. <button className="link" onClick={() => setRoadmapFilter("all")}>Show all items</button></p>}
      <div className="research-inspector research-roadmap-detail" aria-live="polite">
        <div className="research-roadmap-detail-head"><span className="research-roadmap-icon"><Icon k={roadmapItem.icon} size={18} /></span><div><span className="cap-l">{roadmapItem.id} · {ROADMAP_HORIZONS.find((h) => h.id === roadmapItem.horizon).label} · proposed</span><h3>{roadmapItem.title}</h3></div>
          <div className="research-roadmap-chips"><Status sem="sample">Synthetic prototype</Status><Status sem={roadmapItem.blocked ? "blocked" : "validate"}>{roadmapItem.blocked ? "Blocked" : "Needs validation"}</Status></div></div>
        <div className="research-chain research-roadmap-chain" aria-label={`Trace for ${roadmapItem.id}`}>
          {roadmapItem.pain !== null
            ? <button onClick={() => fromRoadmap("pains", () => selectPain(roadmapItem.pain))}><small>Painpoint</small><b>H{roadmapItem.pain + 1} · hypothesis</b></button>
            : <button onClick={() => fromRoadmap(roadmapItem.finding.section)}><small>Research finding</small><b>{roadmapItem.finding.label}</b></button>}
          {roadmapOutcomes.length
            ? <button onClick={() => fromRoadmap("outcomes", () => { const match = roadmapOutcomes.find((o) => activeGroup.outcomes.includes(o.n)); if (match) selectOutcome(match); })}><small>Intended outcome</small><b>{roadmapOutcomes.map((o) => `O${o.n}`).join(" / ")}</b></button>
            : <span><small>Intended outcome</small><b>Set at {roadmapGate.id}</b></span>}
          <button onClick={() => leaveRoadmap(roadmapItem.route)}><small>Prototype response</small><b>{VIEW_LABEL[roadmapItem.route]}</b></button>
          <button onClick={() => leaveRoadmap("gates")}><small>Evidence gate</small><b>{roadmapGate.id} · {roadmapGate.day}</b></button>
          <span><small>Status</small><b>{roadmapItem.blocked ? "Blocked" : "Needs validation"}</b></span>
        </div>
        <dl>
          <dt>Intended outcome</dt><dd>{roadmapOutcomes.length ? roadmapOutcomes.map((o) => `O${o.n} ${o.text}`).join(" · ") : `Not yet set. ${roadmapGate.decision}`} <span className="research-roadmap-basis">Author estimate</span></dd>
          <dt>{roadmapItem.pain !== null ? "Linked painpoint" : "Linked finding"}</dt><dd>{roadmapItem.pain !== null ? CUSTOMER_PAINS[roadmapItem.pain].pain : roadmapItem.finding.label} <span className="research-roadmap-basis">{roadmapItem.pain !== null ? "Untested hypothesis" : "Author’s framework"}</span></dd>
          <dt>Prototype response</dt><dd>{roadmapItem.response}. <span className="research-roadmap-basis">Synthetic fixture · no live integration</span></dd>
          <dt>Evidence needed</dt><dd>{itemEvidence(roadmapItem)}. Exit at {roadmapGate.id}: {roadmapGate.decision}</dd>
          <dt>Status</dt><dd>{roadmapItem.blocked ? `${roadmapItem.blocked}. Internal evidence needed before this can be judged.` : "No BCG employee has tested this. Gate not started."}</dd>
        </dl>
        <div className="row">
          <button className="btn small primary" onClick={() => leaveRoadmap(roadmapItem.route)}>Open {VIEW_LABEL[roadmapItem.route]}<Arrow /></button>
          <button className="btn small" onClick={() => leaveRoadmap("gates")}>Decision gates<Arrow /></button>
          {roadmapItem.pain !== null && <button className="btn small" onClick={() => roadmapEvidence([painClaims[roadmapItem.pain].id])}>Claim {painClaims[roadmapItem.pain].id}<Arrow /></button>}
          {roadmapItem.blocked && <button className="btn small" onClick={() => leaveRoadmap("questions")}>Open questions<Arrow /></button>}
        </div>
      </div>
    </section>
    <section className="card research-section" id="research-governance" ref={panel("governance")}><SectionTitle id="governance" caption="Evidence to collect before the next funding decision." topline={governanceOrigin === "next" ? nextLead : riskLead} /><h3 className="research-pairs-title">Risk / assumption → validation action</h3><ValidationPairs /><p className="research-decision-gate">Decision gate: fund, revise or stop the next wave.</p><div className="research-validation"><Icon k="blocked" size={17} /><div><b>Validation gate</b><span>These checks require employee evidence, internal baselines and accountable integration review.</span></div><RouteButton go={go} route="gates">Open decision gates</RouteButton></div><div className="research-source-actions"><RouteButton go={go} route="questions">Open questions</RouteButton><RouteButton go={go} route="claims">Claim ledger</RouteButton></div></section>
    <section className="card research-section" id="research-marketcontext" ref={panel("marketcontext")}>
      <SectionTitle id="marketcontext" caption="Public signals placed against four questions in the research frame. A filled cell opens its scoped source." finding="Public context defines the question; interviews and internal baselines must test the answer."><Label kind="src">Public context</Label></SectionTitle>
      <p className="research-note">This is an illustrative context map, not a competitor capability rating or an assessment of internal BCG tools. The job posting remains pending direct verification.</p>
      <p className="research-signal-legend">● Scoped public signal · ○ No signal mapped · ▲ Value question to validate. Focus a marker for detail.</p><div className="research-matrix-wrap" role="region" tabIndex={0} aria-label="Public context matrix; scroll horizontally on narrow screens"><div className="research-matrix"><div className="research-matrix-corner">Public source</div>{themes.map((theme) => <b key={theme}>{theme}</b>)}{SOURCE_LIST.filter((item) => item.key !== "posting").map((item) => <React.Fragment key={item.key}><div className="research-matrix-source"><strong>{item.ref} · {SOURCES[item.key].kind}</strong><small>{item.scope}</small></div>{themes.map((theme) => { const matches = MARKET_SIGNALS.map((s, index) => ({ s, index })).filter(({ s, index }) => s.source === item.key && signalThemes[index] === theme); return <div className="research-matrix-cell" key={theme}>{matches.length ? matches.map(({ s, index }) => <button key={index} aria-pressed={signalIndex === index} onClick={() => setSignalIndex(index)} title={s.body}><Signal state={theme === "Value" ? "friction" : "positive"} label={s.tag} detail={s.body} />{s.tag}</button>) : <span><Signal state="neutral" label={`${item.ref} ${theme}`} detail="No public signal mapped; unassessed, not absent" /></span>}</div>; })}</React.Fragment>)}</div></div>
      <div className="research-inspector research-context-detail" aria-live="polite"><div><span className="cap-l">{source.ref} · {source.date} · {source.scope}</span><h3>{signal.tag}: {signal.stat} {signal.unit}</h3><p>{signal.body}</p></div><div className="row"><a className="btn small" href={source.url} target="_blank" rel="noreferrer">Read public source <Arrow /></a><RouteButton go={go} route="brief">Open decision brief</RouteButton></div></div>
    </section>
    <section className="card research-section" id="research-sources" ref={panel("sources")}><SectionTitle id="sources" caption="Public sources for strategic, competitor and cross-professional context. Populations are provenance, not personas or cohorts." topline={riskLead} /><ResearchLimits /><div className="research-register"><div><b>Strategic context</b>{SOURCE_LIST.map((item) => <a key={item.key} href={item.url} target="_blank" rel="noreferrer">{item.ref} · {item.label} <small>{item.checked ? item.date : "Direct verification pending"}</small></a>)}</div><div><b>Meeting / communication comparators</b>{RESEARCH_COMPETITORS.map((item) => <div key={item.id}><strong>{item.name}</strong>{[...new Map(Object.values(item.cells).filter((c) => c.source).map((c) => [c.source.url, c.source])).values()].map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} <small>Checked {source.checked}</small></a>)}</div>)}</div></div>
      <div className="research-professional"><div className="research-professional-head"><div><span className="cap-l">Cross-professional source populations · public secondary context</span><h3>Compare work dimensions, not role averages <Info label="Cross-professional evidence boundary"><span>These records have different samples, units and periods. No values are pooled. The consultant journey remains synthetic sample data, with quantitative allocation unassessed.</span></Info></h3></div><small>Population tags identify source scope only</small></div><div className="research-population-tags" aria-label="Source populations">{RESEARCH_POPULATIONS.map((population) => <span key={population.id} title={`${population.status}. ${population.note}`} tabIndex="0"><b>{population.label}</b><small>{population.status}</small></span>)}</div><div className="research-professional-layout"><div className="research-professional-list" role="group" aria-label="Cross-professional public source records">{PROFESSIONAL_SOURCES.map((item) => <button key={item.id} aria-pressed={professionalSourceId === item.id} onClick={() => setProfessionalSourceId(item.id)}><b>{item.title}</b><small>{RESEARCH_POPULATIONS.find((population) => population.id === item.population).label} · {item.confidence}</small></button>)}</div><div className="research-inspector research-professional-detail" aria-live="polite"><span className="cap-l">{professionalPopulation.label} · {professionalSource.type}</span><h3>{professionalSource.title}</h3><dl><dt>Population / sample</dt><dd>{professionalSource.sample}</dd><dt>Time period</dt><dd>{professionalSource.period}</dd><dt>Metric / unit</dt><dd>{professionalSource.metric}</dd><dt>Confidence</dt><dd>{professionalSource.confidence}</dd><dt>Limitation</dt><dd>{professionalSource.limitation}</dd><dt>Supports</dt><dd>{professionalSource.implication}</dd><dt>Does not support</dt><dd>{professionalSource.unsupported}</dd></dl><a href={professionalSource.url} target="_blank" rel="noreferrer">Open public source <Arrow /></a></div></div></div><div className="research-source-actions"><RouteButton go={go} route="sources">Open source register</RouteButton><RouteButton go={go} route="claims">Open claim ledger</RouteButton></div></section>
  </div>;
}
