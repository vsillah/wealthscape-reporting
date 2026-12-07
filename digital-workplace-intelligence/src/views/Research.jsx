import React, { useEffect, useRef, useState } from "react";
import { AREAS, CUSTOMER_PAINS, GROUPS, MARKET_SIGNALS, OUTCOMES, RECOMMENDATIONS, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST } from "../evidence.js";
import { journeyFor } from "../journey.js";
import { oppScore } from "../model.js";
import { RESEARCH_COMPETITORS, RESEARCH_DIMENSIONS } from "../researchCompetitors.js";
import { Arrow, Icon, Info, Label, Status, WsHead } from "../ui.jsx";
import "./Research.css";

const painClaims = CLAIMS.filter((claim) => claim.type === "Hypothesis");
const themes = ["Adoption", "Reuse", "Workflow", "Value"];
// These categories organize existing public statements. They are an author's
// framework, not a vendor score or an assessment of BCG's internal estate.
const signalThemes = ["Adoption", "Reuse", "Adoption", "Workflow", "Value", "Value"];
const sections = [
  ["thesis", "Leadership decision", "scope"],
  ["competitors", "Competitor research", "find"],
  ["capabilities", "Capability gaps", "setup"],
  ["pains", "Customer context", "hypothesis"],
  ["outcomes", "Outcomes & opportunities", "track"],
  ["journey", "Job map / user journey", "plan"],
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

export default function Research({ ctx }) {
  const { group, go, focus, setFocus } = ctx;
  const [painIndex, setPainIndex] = useState(0);
  const [stepId, setStepId] = useState("plan");
  const [signalIndex, setSignalIndex] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [competitorId, setCompetitorId] = useState("zoom");
  const [dimensionId, setDimensionId] = useState("capture");
  const [competitorView, setCompetitorView] = useState("map");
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
    <div className="research-key" aria-label="Evidence key">
      <span><Status>Sourced</Status> Public, scoped</span><span><Status>Hypothesis</Status> Untested</span><span><Status>Estimate</Status> Directional</span><span><Status>Sample</Status> Illustrative</span><span><span className="research-derived">Derived</span> Author's framework</span><span><Status>Blocked</Status> Internal evidence needed</span>
    </div>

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
      <div className="research-split">
        <div className="research-pains" role="group" aria-label="Pain-point hypotheses">
          {CUSTOMER_PAINS.map((item, index) => <button key={item.pain} className="research-pain" aria-pressed={painIndex === index} onClick={() => setPainIndex(index)}><span className="research-number num">H{index + 1}</span><span>{item.pain}</span></button>)}
        </div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Hypothesis H{painIndex + 1} · confidence low</span><h3>{selectedPain.pain}</h3><dl><dt>Next validation</dt><dd>{selectedPain.test}</dd><dt>Prototype handoff</dt><dd>{painClaim.usedIn.map((route) => <button className="research-text-link" key={route} onClick={() => go(route)}>{route} <Arrow /></button>)}</dd></dl><button className="link" onClick={() => evidence([painClaim.id])}>Inspect claim and provenance <Arrow /></button></div>
      </div>
    </section>

    <section className="card research-section" id="research-journey" ref={panel("journey")}>
      <SectionTitle id="journey" caption={`Active sample journey: ${activeGroup.name}. Change Group above to compare a different path.`} finding="The same eight job steps take a different route for each sample group."><Status>Sample</Status></SectionTitle>
      <div className="research-journey" role="group" aria-label={`${activeGroup.name} journey steps`}>
        {journey.steps.map((item) => <button key={item.id} className="research-step" data-on={item.on || undefined} aria-pressed={stepId === item.id} onClick={() => setStepId(item.id)}><span className="research-step-icon"><Icon k={item.id} size={17} /></span><small className="num">{item.n} / {item.on ? "On path" : "Available"}</small><b>{item.label}</b></button>)}
      </div>
      <div className="research-journey-detail" aria-live="polite"><div><span className="cap-l">{activeGroup.name} · Step {step.n}</span><h3>{step.short}</h3><p>{step.goal}. {step.task}</p>{step.friction && <span className="research-friction"><Icon k="priority" size={13} /> Possible friction: {step.friction}</span>}</div><RouteButton go={go} route={step.view}>Open {step.view === "today" ? "Today" : step.view}</RouteButton></div>
    </section>

    <section className="card research-section" id="research-outcomes" ref={panel("outcomes")}>
      <SectionTitle id="outcomes" caption={`Top outcomes for ${activeGroup.name}, ranked by the current directional gap formula.`} finding="The ranking is a decision aid until employees score importance and satisfaction themselves."><Status>Estimate</Status></SectionTitle>
      <div className="research-split research-outcome-split"><div className="research-outcomes" role="group" aria-label="Ranked outcomes">{ranked.map((item, index) => <button key={item.n} className="research-outcome" aria-pressed={selected.n === item.n} onClick={() => setFocus(item.n)}><span className="research-rank num">{String(index + 1).padStart(2, "0")}</span><span className="research-outcome-body"><b>{item.text}</b><span className="research-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (oppScore(item) / 20) * 100)}%` }} /></span></span><strong className="num">{oppScore(item).toFixed(1)}</strong></button>)}</div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Outcome {selected.n} · {AREAS[selected.area].short}</span><h3>{selected.text}</h3><dl><dt>Importance / satisfaction</dt><dd className="num">{selected.imp.toFixed(1)} / {selected.sat.toFixed(1)} · estimated</dd><dt>Job step</dt><dd>{journey.steps[selected.step - 1].label}</dd><dt>Gap score</dt><dd className="num">{oppScore(selected).toFixed(1)} · importance + (importance − satisfaction)</dd></dl><RouteButton go={go} route="outcomes" primary>Open selected outcome</RouteButton></div>
      </div>
    </section>

    <section className="card research-section" id="research-recommendations" ref={panel("recommendations")}>
      <SectionTitle id="recommendations" caption="Three proposed moves from the existing framework. Each opens the working prototype." finding="Sequence work by the outcome it improves, then review the evidence before funding." />
      <div className="research-recommendations">{RECOMMENDATIONS.map((item) => <article key={item.n}><span className="research-number num">0{item.n}</span><div><h3>{item.title}</h3><p>{item.body}</p><RouteButton go={go} route={item.view === "tools" ? "finder" : item.view}>Open {item.view === "tools" ? "tool finder" : item.view}</RouteButton></div></article>)}</div>
    </section>

    <section className="card research-section" id="research-trace" ref={panel("resolution")}>
      <SectionTitle id="resolution" caption="Every research element has a route to inspect. Group and selected outcome travel with you where supported." finding="A research claim is useful here when its prototype response and next validation step are both visible." />
      <div className="research-trace" role="list">{trace.map((item) => <div role="listitem" key={item.title}><div><b>{item.title}</b><span>{item.basis}</span></div><button className="link" onClick={() => go(item.route)}>{item.action} <Arrow /></button></div>)}</div>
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
