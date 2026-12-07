import React, { useEffect, useRef, useState } from "react";
import { AREAS, CUSTOMER_PAINS, GROUPS, JOB_MAP, MARKET_SIGNALS, OUTCOMES, RECOMMENDATIONS, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST } from "../evidence.js";
import { journeyFor } from "../journey.js";
import { oppScore } from "../model.js";
import { RESEARCH_COMPETITORS, RESEARCH_DIMENSIONS } from "../researchCompetitors.js";
import { MARKET_QUADRANTS, OPPORTUNITY_QUADRANTS, PAIN_TRACE, outcomeQuadrant } from "../researchFramework.js";
import { Arrow, Icon, Info, Label, Status, WsHead } from "../ui.jsx";
import "./Research.css";

const painClaims = CLAIMS.filter((claim) => claim.type === "Hypothesis");
const themes = ["Adoption", "Reuse", "Workflow", "Value"];
// These categories organize existing public statements. They are an author's
// framework, not a vendor score or an assessment of BCG's internal estate.
const signalThemes = ["Adoption", "Reuse", "Adoption", "Workflow", "Value", "Value"];
const sections = [
  ["thesis", "Leadership decision", "scope"],
  ["market", "Market size & growth", "track"],
  ["competitors", "Competitor research", "find"],
  ["capabilities", "Capability gaps", "setup"],
  ["pains", "Customer context", "hypothesis"],
  ["journey", "Job map / user journey", "plan"],
  ["outcomes", "Outcomes & opportunities", "track"],
  ["recommendations", "Recommendations", "check"],
  ["resolution", "Resolution strategy", "handoff"],
  ["governance", "Governance / validation", "blocked"],
  ["marketcontext", "Public context signals", "sourced"],
  ["sources", "Source register", "sourced"],
];
const trace = [
  { title: "Problem frame", basis: "Six untested pain hypotheses", route: "workday", action: "Follow the workday" },
  { title: "Day / job map", basis: "Group-specific sample journey", route: "today", action: "Open the active day" },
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

function SectionTitle({ id, caption, finding, children }) {
  const n = sections.findIndex(([key]) => key === id);
  const [, title, icon] = sections[n];
  return <div className="research-section-head"><span className="research-section-icon"><Icon k={icon} size={20} /></span><div><span className="crumb">{String(n + 1).padStart(2, "0")} / Research chain</span><h2>{title}</h2><p>{caption}</p>{finding && <p className="research-finding"><b>Finding</b> {finding}</p>}</div>{children}</div>;
}

function RouteButton({ go, route, children, primary = false }) {
  return <button className={`btn small${primary ? " primary" : ""}`} onClick={() => go(route)}>{children}<Arrow /></button>;
}

function Cascade({ painIndex, painPath, painOutcomes, painMove, onNavigate, onEvidence }) {
  return <div className="research-chain" aria-label={`Trace from hypothesis H${painIndex + 1} to validation`}><span><small>Hypothesis</small><b>H{painIndex + 1}</b></span><span><small>Job step</small><b>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" / ")}</b></span><span><small>Outcome</small><b>{painOutcomes.map((o) => `O${o.n}`).join(" / ")}</b></span><span><small>Move</small><b>R{painMove.n}</b></span><button onClick={() => onNavigate(painPath.route)}><small>Prototype</small><b>{painPath.route} →</b></button><button onClick={onEvidence}><small>Validate</small><b>Claim →</b></button></div>;
}

export default function Research({ ctx }) {
  const { group, go, focus, setFocus } = ctx;
  const [painIndex, setPainIndex] = useState(0);
  const [stepId, setStepId] = useState("plan");
  const [signalIndex, setSignalIndex] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [competitorId, setCompetitorId] = useState("zoom");
  const [dimensionId, setDimensionId] = useState("capture");
  const [competitorView, setCompetitorView] = useState("map");
  const [marketId, setMarketId] = useState("scale");
  const [opportunityId, setOpportunityId] = useState("underserved");
  const [allSteps, setAllSteps] = useState(false);
  const panels = useRef({});
  const nav = useRef(null);
  const jump = (index) => { setActiveSection(index); panels.current[sections[index][0]]?.scrollIntoView({ block: "start", behavior: "instant" }); };
  useEffect(() => {
    const update = () => {
      const edge = (nav.current?.getBoundingClientRect().bottom || 0) + 22;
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
  const selectedQuadrant = OPPORTUNITY_QUADRANTS.find((item) => item.id === opportunityId);
  const quadrantOutcomes = ranked.filter((item) => outcomeQuadrant(item) === opportunityId);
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

  return <div className="ws research">
    <WsHead crumb="Understand / Research" title="Research & frameworks" desc="How a workday problem becomes an outcome, a prototype response and a validation decision.">
      <Label>Outside-in framework</Label>
    </WsHead>
    <nav className="research-navigation" ref={nav} aria-label="Research section navigation"><label>Jump to section<select value={activeSection} onChange={(event) => jump(Number(event.target.value))}>{sections.map(([id, label], index) => <option key={id} value={index}>{index + 1}. {label}</option>)}</select></label><div className="research-paging"><button disabled={activeSection === 0} onClick={() => jump(activeSection - 1)}>← Previous</button><span className="num">{activeSection + 1} / {sections.length}</span><button disabled={activeSection === sections.length - 1} onClick={() => jump(activeSection + 1)}>Next →</button></div></nav>
    <section className="research-hero" id="research-thesis" ref={panel("thesis")} aria-label="Research question and evidence boundary">
      <div><span className="cap-l">Strategic question</span><h2>Where should Digital Workplace remove friction first?</h2><p>Start with the work people need to finish. Test the six hypotheses, rank outcomes with employees, then fund one group at a time.</p></div>
      <div className="research-boundary"><b>Evidence boundary</b><span>Public statements inform context. The journey and prototype are synthetic; scores are directional estimates. No BCG employee research or internal system access is claimed.</span><Info label="Research evidence boundary">Public sources have links, dates and scope in the source register. The original job-posting URL is pending direct verification. Hypotheses and estimates need research with the relevant teams.</Info></div>
    </section>
    <section className="card research-executive" aria-label="Decision-ready executive summary"><div className="research-executive-lead"><span className="cap-l">Executive summary · proposed decision</span><h2>Validate one cross-tool workday path before funding broader automation.</h2><p>Decision question: can a bounded case or meeting journey carry context, room readiness, decisions and owners through a review gate?</p><span className="cap-l">Strategic implication</span><p>Fund a measured path through one group and one outcome before widening the workflow.</p><RouteButton go={go} route="brief" primary>Read decision brief</RouteButton></div><div className="research-executive-grid"><article><Status>Hypothesis</Status><b>Customer / pain</b><span>Six untested hypotheses place friction at handoffs between tools, rooms and people.</span><button className="link" onClick={() => jump(sections.findIndex(([id]) => id === "pains"))}>Inspect painpoints <Arrow /></button></article><article><Status>Sourced</Status><b>Competitive signal</b><span>Public vendor pages cover capture and follow-through in parts; a continuous case thread remains a hypothesis.</span><button className="link" onClick={() => jump(sections.findIndex(([id]) => id === "competitors"))}>Compare tools <Arrow /></button></article><article><Status>Estimate</Status><b>Outcome priority</b><span>Directional importance and satisfaction scores suggest where the active group is underserved.</span><button className="link" onClick={() => jump(sections.findIndex(([id]) => id === "outcomes"))}>Inspect outcomes <Arrow /></button></article><article><Status>Blocked</Status><b>Operating / governance</b><span>Employee outcomes, internal baselines and integration ownership still need validation.</span><button className="link" onClick={() => jump(sections.findIndex(([id]) => id === "governance"))}>Read validation gates <Arrow /></button></article></div><div className="research-executive-footer"><b>Proposed response</b><span>Use Today, room readiness, decision brief and Case plan as a synthetic, review-only test.</span><RouteButton go={go} route="caseplan">Open Case plan</RouteButton></div></section>
    <div className="research-key" aria-label="Evidence key">
      <span><Status>Sourced</Status> Public, scoped</span><span><Status>Hypothesis</Status> Untested</span><span><Status>Estimate</Status> Directional</span><span><Status>Sample</Status> Illustrative</span><span><span className="research-derived">Derived</span> Author's framework</span><span><Status>Blocked</Status> Internal evidence needed</span>
    </div>

    <section className="card research-section" id="research-market" ref={panel("market")}><SectionTitle id="market" caption="Four outside-in market questions. Public counts are context signals; market revenue, spend and growth remain unassessed." finding="High adoption and tool volume do not establish addressable market size or value conversion."><Status>Estimate</Status></SectionTitle><div className="research-axis"><span>Growth / momentum ↑</span><span>Market size / reach →</span></div><div className="research-four-grid research-market-grid" role="group" aria-label="Market size and growth four-square matrix">{MARKET_QUADRANTS.map((item) => <button key={item.id} aria-pressed={marketId === item.id} onClick={() => setMarketId(item.id)}><span className="cap-l">{item.axis}</span><strong className="num">{item.value}</strong><b>{item.title}</b><small>{item.basis}</small></button>)}</div><div className="research-inspector research-framework-inspector" aria-live="polite"><div><span className="cap-l">{selectedMarket.basis} · {selectedMarket.axis}</span><h3>{selectedMarket.title} · {selectedMarket.value}</h3><p>{selectedMarket.finding}</p><span className="research-source-line">{selectedMarket.sourceKey ? <a href={SOURCES[selectedMarket.sourceKey].url} target="_blank" rel="noreferrer">{selectedMarket.source} ↗</a> : selectedMarket.source}</span><small>Limitation: these values are not a comparable market-size or growth series. Internal spend, denominators and trend baselines are unassessed.</small></div><RouteButton go={go} route={selectedMarket.route}>Inspect next step</RouteButton></div></section>

    <section className="card research-section" id="research-competitors" ref={panel("competitors")}>
      <SectionTitle id="competitors" caption="Meeting and communication tools placed against the jobs this prototype explores." finding="Public tools cover parts of capture, room operations and follow-through. The cross-tool case thread is the prototype hypothesis."><Label kind="src">Public positioning</Label></SectionTitle>
      <div className="research-evidence-cards" aria-label="Competitor evidence cards"><article><Icon k="transcript" size={18} /><b>Capture is established</b><span>Zoom, Teams, Meet and Slack describe recap or notes features.</span></article><article><Icon k="setup" size={18} /><b>Room signals vary</b><span>Zoom and Teams describe room capabilities; other cells are unassessed here.</span></article><article><Icon k="handoff" size={18} /><b>Case continuity to test</b><span>Public feature pages do not establish one case-level decision thread across these tools.</span></article></div>
      <p className="research-note">Outside-in, vendor-described positioning only. A marked cell is not a verified integration, feature entitlement or BCG-stack assessment. “Not mapped” means unassessed, not absent.</p>
      <div className="research-switch" role="group" aria-label="Competitor view"><button aria-pressed={competitorView === "map"} onClick={() => setCompetitorView("map")}>Capability map</button><button aria-pressed={competitorView === "cards"} onClick={() => setCompetitorView("cards")}>Reference cards</button></div>
      {competitorView === "map" ? <div className="research-competitor-scroll" role="region" tabIndex={0} aria-label="Selectable public competitor capability matrix; scroll horizontally on narrow screens"><div className="research-competitor-matrix"><div className="research-competitor-heading">Public reference</div>{RESEARCH_DIMENSIONS.map((item) => <div className="research-competitor-heading" key={item.id}><Icon k={item.icon} size={15} />{item.short}</div>)}{RESEARCH_COMPETITORS.map((item) => <React.Fragment key={item.id}><div className="research-competitor-name"><b>{item.name}</b><small>{item.focus}</small></div>{RESEARCH_DIMENSIONS.map((d) => { const c = item.cells[d.id]; return <button key={d.id} className="research-competitor-cell" aria-pressed={competitorId === item.id && dimensionId === d.id} data-basis={c.basis} onClick={() => { setCompetitorId(item.id); setDimensionId(d.id); }}><span>{c.basis === "Public" ? "●" : "○"} {c.label}</span></button>; })}</React.Fragment>)}</div></div> : <div className="research-competitor-cards" role="group" aria-label="Competitor references">{RESEARCH_COMPETITORS.map((item) => <button key={item.id} aria-pressed={competitorId === item.id} onClick={() => setCompetitorId(item.id)}><b>{item.name}</b><span>{item.focus}</span><small>{Object.values(item.cells).filter((c) => c.basis === "Public").length} scoped public cells</small></button>)}</div>}
      <div className="research-inspector research-competitor-detail" aria-live="polite"><div><span className="cap-l">{competitor.name} · {dimension.label} · {competitorCell.basis}</span><h3>{competitorCell.label}</h3><p>{competitorCell.note}</p><div className="research-source-line">{competitorCell.source ? <a href={competitorCell.source.url} target="_blank" rel="noreferrer">{competitorCell.source.label} ↗</a> : <span>Evidence pending · next step: inspect the vendor's published scope</span>}{competitorCell.source && <small>Checked {competitorCell.source.checked}</small>}</div></div><RouteButton go={go} route={competitorCell.route}>Open {competitorCell.route === "today" ? "Today" : competitorCell.route}</RouteButton></div>
      <div className="research-competitor-handoffs"><b>Prototype response</b><button className="link" onClick={() => go("today")}>Today / relationship context <Arrow /></button><button className="link" onClick={() => go("today")}>Tool connections <Arrow /></button><button className="link" onClick={() => go("rooms")}>Room readiness <Arrow /></button><button className="link" onClick={() => go("brief")}>Decision brief <Arrow /></button><button className="link" onClick={() => go("caseplan")}>Case plan <Arrow /></button><button className="link" onClick={() => go("outcomes")}>Outcomes <Arrow /></button></div>
    </section>

    <section className="card research-section" id="research-capabilities" ref={panel("capabilities")}><SectionTitle id="capabilities" caption="Discovery gaps framed from the public comparison. No internal stack audit has been performed." finding="The proposed opportunity is an inspectable path from meeting evidence to a reviewed case decision." /><div className="research-gap-map">{RESEARCH_DIMENSIONS.map((item) => <button key={item.id} aria-pressed={dimensionId === item.id} onClick={() => { setDimensionId(item.id); jump(1); }}><Icon k={item.icon} size={19} /><b>{item.label}</b><span>{RESEARCH_COMPETITORS.filter((c) => c.cells[item.id].basis === "Public").length} public references · inspect</span></button>)}</div></section>

    <section className="card research-section" id="research-pains" ref={panel("pains")}>
      <SectionTitle id="pains" caption="Six hypotheses from the current discovery frame. Select one to see the test and its prototype handoff." finding="The pressure point is often the handoff between tools, people and physical meeting spaces."><Status>Hypothesis</Status></SectionTitle>
      <Cascade painIndex={painIndex} painPath={painPath} painOutcomes={painOutcomes} painMove={painMove} onNavigate={go} onEvidence={() => evidence([painClaim.id])} />
      <div className="research-split">
        <div className="research-pains" role="group" aria-label="Pain-point hypotheses">
          {CUSTOMER_PAINS.map((item, index) => <button key={item.pain} className="research-pain" aria-pressed={painIndex === index} onClick={() => selectPain(index)}><span className="research-number num">H{index + 1}</span><span>{item.pain}</span></button>)}
        </div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Hypothesis H{painIndex + 1} · confidence low</span><h3>{selectedPain.pain}</h3><dl><dt>Next validation</dt><dd>{selectedPain.test}</dd><dt>Journey touchpoints</dt><dd>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" → ")}</dd><dt>Prototype handoff</dt><dd>{painClaim.usedIn.map((route) => <button className="research-text-link" key={route} onClick={() => go(route)}>{route} <Arrow /></button>)}</dd></dl><button className="link" onClick={() => evidence([painClaim.id])}>Inspect claim and provenance <Arrow /></button></div>
      </div>
    </section>

    <section className="card research-section" id="research-journey" ref={panel("journey")}>
      <SectionTitle id="journey" caption={`Active sample journey: ${activeGroup.name}. Change Group above to compare a different path.`} finding="The same eight job steps take a different route for each sample group."><Status>Sample</Status></SectionTitle>
      <div className="research-journey-toolbar"><span>● On path · ▲ Hypothesis friction · ○ Available</span><button className="chip" aria-pressed={allSteps} onClick={() => setAllSteps(!allSteps)}>{allSteps ? "Active group path" : "All phases"}</button></div>
      <div className="research-journey" role="group" aria-label={`${activeGroup.name} journey steps`}>
        {journey.steps.map((item) => <button key={item.id} className="research-step" data-on={item.on || undefined} data-muted={!allSteps && !item.on || undefined} data-pain={painPath.steps.includes(item.n) || undefined} aria-pressed={stepId === item.id} onClick={() => selectStep(item)}><span className="research-step-icon"><Icon k={item.id} size={17} /></span><small className="num">{item.n} / {item.on ? "On path" : "Available"}</small><b>{item.label}</b>{painPath.steps.includes(item.n) && <small className="research-step-pain">▲ H{painIndex + 1}</small>}</button>)}
      </div>
      <div className="research-swimlane" aria-label="Illustrative journey ownership and friction"><div><b>Work / client moment</b>{journey.steps.map((item) => <span key={item.id}>{item.short}</span>)}</div><div><b>Operations signal</b>{journey.steps.map((item) => <span key={item.id} data-pain={painPath.steps.includes(item.n) || undefined}>{painPath.steps.includes(item.n) ? `H${painIndex + 1} · test friction` : item.fshort || "No mapped pain"}</span>)}</div><div><b>Owner / handoff</b>{journey.steps.map((item) => <span key={item.id}>{item.on ? "Active group path" : "Available step"}</span>)}</div></div>
      <div className="research-journey-detail" aria-live="polite"><div><span className="cap-l">{activeGroup.name} · Step {step.n}</span><h3>{step.short}</h3><p>{step.goal}. {step.task}</p><div className="research-step-links"><span>Linked hypotheses: {stepPainIndices.map((index) => `H${index + 1}`).join(", ") || "none mapped"}</span><span>Selected opportunity: {painOutcomes.map((item) => `O${item.n}`).join(", ")}</span><span>Proposed move: R{painMove.n} · {painMove.title}</span><span>Validation: {selectedPain.test}</span></div>{painPath.steps.includes(step.n) && <span className="research-friction"><Icon k="hypothesis" size={13} /> H{painIndex + 1} intersects this step</span>}{step.friction && <span className="research-friction"><Icon k="priority" size={13} /> Possible friction: {step.friction}</span>}</div><RouteButton go={go} route={step.view}>Open {step.view === "today" ? "Today" : step.view}</RouteButton></div>
      <Cascade painIndex={painIndex} painPath={painPath} painOutcomes={painOutcomes} painMove={painMove} onNavigate={go} onEvidence={() => evidence([painClaim.id])} />
    </section>

    <section className="card research-section" id="research-outcomes" ref={panel("outcomes")}>
      <SectionTitle id="outcomes" caption={`Top outcomes for ${activeGroup.name}, ranked by the current directional gap formula.`} finding="The ranking is a decision aid until employees score importance and satisfaction themselves."><Status>Estimate</Status></SectionTitle>
      <div className="research-axis"><span>Importance ↑</span><span>Satisfaction →</span></div><div className="research-four-grid research-opportunity-grid" role="group" aria-label="Four-square outcome opportunity map">{OPPORTUNITY_QUADRANTS.map((item) => { const items = ranked.filter((outcome) => outcomeQuadrant(outcome) === item.id); return <div className="research-quadrant" key={item.id} data-selected={opportunityId === item.id || undefined}><button className="research-quadrant-head" aria-pressed={opportunityId === item.id} onClick={() => { setOpportunityId(item.id); if (items[0]) selectOutcome(items[0]); }}><span className="cap-l">{item.axis}</span><strong className="num">{items.length}</strong><b>{item.title}</b><small>Directional outcome{items.length === 1 ? "" : "s"}</small></button><div className="research-quadrant-points">{items.map((outcome) => <button key={outcome.n} aria-label={`Select outcome O${outcome.n}: ${outcome.text}`} aria-pressed={selected.n === outcome.n} data-muted={selected.n !== outcome.n || undefined} onClick={() => selectOutcome(outcome)}>O{outcome.n}</button>)}</div></div>; })}</div><div className="research-inspector research-framework-inspector" aria-live="polite"><div><span className="cap-l">Opportunity quadrant · author thresholds</span><h3>{selectedQuadrant.title}</h3><p>{quadrantOutcomes.length ? quadrantOutcomes.map((item) => `O${item.n} ${item.text}`).join(" · ") : "No outcomes for this group fall in this quadrant under the current estimates."}</p><small>High importance ≥ 8.5; lower satisfaction &lt; 5. Scores are author estimates, not survey results.</small></div><RouteButton go={go} route={selectedQuadrant.route}>Inspect response</RouteButton></div>
      <div className="research-split research-outcome-split"><div className="research-outcomes" role="group" aria-label="Ranked outcomes">{ranked.map((item, index) => <button key={item.n} className="research-outcome" aria-pressed={selected.n === item.n} onClick={() => selectOutcome(item)}><span className="research-rank num">{String(index + 1).padStart(2, "0")}</span><span className="research-outcome-body"><b>{item.text}</b><span className="research-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (oppScore(item) / 20) * 100)}%` }} /></span></span><strong className="num">{oppScore(item).toFixed(1)}</strong></button>)}</div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Outcome {selected.n} · {AREAS[selected.area].short} · author estimate</span><h3>{selected.text}</h3><dl><dt>Importance / satisfaction</dt><dd className="num">{selected.imp.toFixed(1)} / {selected.sat.toFixed(1)} · estimated proxies</dd><dt>Job step</dt><dd>{journey.steps[selected.step - 1].label}</dd><dt>Gap score</dt><dd className="num">{oppScore(selected).toFixed(1)} · importance + (importance − satisfaction)</dd><dt>Painpoint linkage</dt><dd>{PAIN_TRACE.map((path, index) => path.outcomes.includes(selected.n) ? `H${index + 1}` : null).filter(Boolean).join(", ") || "Not mapped"}</dd><dt>UX response</dt><dd>{selectedOutcomePath?.resolution || "Validate the job before selecting a response."}</dd><dt>Prototype coverage</dt><dd>{selectedOutcomePath ? `Illustrative ${selectedOutcomePath.route} response · no live provider` : "No direct prototype route mapped yet"}</dd><dt>Source / basis</dt><dd>Directional author scores; employee survey pending</dd></dl><div className="row"><RouteButton go={go} route="outcomes" primary>Open selected outcome</RouteButton><button className="link" onClick={() => evidence([outcomeEstimateClaim.id])}>Inspect estimate claim <Arrow /></button></div></div>
      </div>
      <div className="research-cascade" aria-live="polite"><span className="cap-l">H{painIndex + 1} · linked outcomes across groups</span><div>{painOutcomes.map((item) => <button key={item.n} onClick={() => { if (activeGroup.outcomes.includes(item.n)) setFocus(item.n); else go("outcomes"); }}>O{item.n} · {item.text}<Arrow /></button>)}</div></div>
    </section>

    <section className="card research-section" id="research-recommendations" ref={panel("recommendations")}>
      <SectionTitle id="recommendations" caption="Three proposed moves from the existing framework. Each opens the working prototype." finding="Sequence work by the outcome it improves, then review the evidence before funding." />
      <div className="research-cascade"><span className="cap-l">H{painIndex + 1} → proposed move {painMove.n}</span><b>{painMove.title}</b><p>{painPath.resolution}</p><RouteButton go={go} route={painMove.view === "tools" ? painPath.route : painMove.view}>Inspect linked response</RouteButton></div><div className="research-recommendations">{RECOMMENDATIONS.map((item) => <article key={item.n} data-related={painPath.move === item.n || undefined}><span className="research-number num">0{item.n}</span><div><h3>{item.title}</h3><p>{item.body}</p><RouteButton go={go} route={item.view === "tools" ? "finder" : item.view}>Open {item.view === "tools" ? "tool finder" : item.view}</RouteButton></div></article>)}</div>
    </section>

    <section className="card research-section" id="research-trace" ref={panel("resolution")}>
      <SectionTitle id="resolution" caption="Every research element has a route to inspect. Group and selected outcome travel with you where supported." finding="A research claim is useful here when its prototype response and next validation step are both visible." />
      <div className="research-cascade"><span className="cap-l">Selected chain · H{painIndex + 1}</span><b>{selectedPain.pain}</b><p>{painPath.steps.map((n) => JOB_MAP[n - 1].step).join(" → ")} → {painOutcomes.map((item) => `O${item.n}`).join(", ")} → {painMove.title}</p><RouteButton go={go} route={painPath.route} primary>Open prototype response</RouteButton></div><div className="research-trace" role="list">{trace.map((item) => <div role="listitem" key={item.title}><div><b>{item.title}</b><span>{item.basis}</span></div><button className="link" onClick={() => go(item.route)}>{item.action} <Arrow /></button></div>)}</div>
    </section>
    <section className="card research-section" id="research-governance" ref={panel("governance")}><SectionTitle id="governance" caption="What must be checked before a plan or integration can be treated as real." finding="Employee evidence, internal tool access and accountable review remain open gates." /><div className="research-validation"><Icon k="blocked" size={17} /><div><b>Validation gate</b><span>Internal baselines, employee interviews and a scored capability comparison remain blocked from this outside-in view.</span></div><RouteButton go={go} route="gates">Open decision gates</RouteButton></div><div className="research-source-actions"><RouteButton go={go} route="questions">Open questions</RouteButton><RouteButton go={go} route="claims">Claim ledger</RouteButton></div></section>
    <section className="card research-section" id="research-marketcontext" ref={panel("marketcontext")}>
      <SectionTitle id="marketcontext" caption="Public signals placed against four questions in the research frame. A filled cell opens its scoped source." finding="Public context defines the question; interviews and internal baselines must test the answer."><Label kind="src">Public context</Label></SectionTitle>
      <p className="research-note">This is an illustrative context map, not a competitor capability rating or an assessment of internal BCG tools. The job posting remains pending direct verification.</p>
      <div className="research-matrix-wrap" role="region" tabIndex={0} aria-label="Public context matrix; scroll horizontally on narrow screens"><div className="research-matrix"><div className="research-matrix-corner">Public source</div>{themes.map((theme) => <b key={theme}>{theme}</b>)}{SOURCE_LIST.filter((item) => item.key !== "posting").map((item) => <React.Fragment key={item.key}><div className="research-matrix-source"><strong>{item.ref} · {SOURCES[item.key].kind}</strong><small>{item.scope}</small></div>{themes.map((theme) => { const matches = MARKET_SIGNALS.map((s, index) => ({ s, index })).filter(({ s, index }) => s.source === item.key && signalThemes[index] === theme); return <div className="research-matrix-cell" key={theme}>{matches.length ? matches.map(({ s, index }) => <button key={index} aria-pressed={signalIndex === index} onClick={() => setSignalIndex(index)} title={s.body}>{s.tag}</button>) : <span aria-label="No signal mapped">—</span>}</div>; })}</React.Fragment>)}</div></div>
      <div className="research-inspector research-context-detail" aria-live="polite"><div><span className="cap-l">{source.ref} · {source.date} · {source.scope}</span><h3>{signal.tag}: {signal.stat} {signal.unit}</h3><p>{signal.body}</p></div><div className="row"><a className="btn small" href={source.url} target="_blank" rel="noreferrer">Read public source <Arrow /></a><RouteButton go={go} route="brief">Open decision brief</RouteButton></div></div>
    </section>
    <section className="card research-section" id="research-sources" ref={panel("sources")}><SectionTitle id="sources" caption="Public sources for the original strategic context and this competitor comparison." finding="Vendor pages describe their own capabilities. Cross-vendor ranking and BCG deployment remain unverified." /><div className="research-register"><div><b>Strategic context</b>{SOURCE_LIST.map((item) => <a key={item.key} href={item.url} target="_blank" rel="noreferrer">{item.ref} · {item.label} <small>{item.checked ? item.date : "Direct verification pending"}</small></a>)}</div><div><b>Meeting / communication comparators</b>{RESEARCH_COMPETITORS.map((item) => <div key={item.id}><strong>{item.name}</strong>{[...new Map(Object.values(item.cells).filter((c) => c.source).map((c) => [c.source.url, c.source])).values()].map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} <small>Checked {source.checked}</small></a>)}</div>)}</div></div><div className="research-source-actions"><RouteButton go={go} route="sources">Open source register</RouteButton><RouteButton go={go} route="claims">Open claim ledger</RouteButton></div></section>
  </div>;
}
