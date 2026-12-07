import React, { useState } from "react";
import { AREAS, CUSTOMER_PAINS, GROUPS, MARKET_SIGNALS, OUTCOMES, RECOMMENDATIONS, SOURCES } from "../data.js";
import { CLAIMS, SOURCE_LIST } from "../evidence.js";
import { journeyFor } from "../journey.js";
import { oppScore } from "../model.js";
import { Arrow, Icon, Info, Label, Status, WsHead } from "../ui.jsx";
import "./Research.css";

const painClaims = CLAIMS.filter((claim) => claim.type === "Hypothesis");
const themes = ["Adoption", "Reuse", "Workflow", "Value"];
// These categories organize existing public statements. They are an author's
// framework, not a vendor score or an assessment of BCG's internal estate.
const signalThemes = ["Adoption", "Reuse", "Adoption", "Workflow", "Value", "Value"];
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

function SectionTitle({ n, title, caption, children }) {
  return <div className="research-section-head"><div><span className="crumb">{String(n).padStart(2, "0")} / Research chain</span><h2>{title}</h2><p>{caption}</p></div>{children}</div>;
}

function RouteButton({ go, route, children, primary = false }) {
  return <button className={`btn small${primary ? " primary" : ""}`} onClick={() => go(route)}>{children}<Arrow /></button>;
}

export default function Research({ ctx }) {
  const { group, go, focus, setFocus } = ctx;
  const [painIndex, setPainIndex] = useState(0);
  const [stepId, setStepId] = useState("plan");
  const [signalIndex, setSignalIndex] = useState(0);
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

  return <div className="ws research">
    <WsHead crumb="Understand / Research" title="Research & frameworks" desc="How a workday problem becomes an outcome, a prototype response and a validation decision.">
      <Label>Outside-in framework</Label>
    </WsHead>
    <section className="research-hero" aria-label="Research question and evidence boundary">
      <div><span className="cap-l">Strategic question</span><h2>Where should Digital Workplace remove friction first?</h2><p>Start with the work people need to finish. Test the six hypotheses, rank outcomes with employees, then fund one group at a time.</p></div>
      <div className="research-boundary"><b>Evidence boundary</b><span>Public statements inform context. The journey and prototype are synthetic; scores are directional estimates. No BCG employee research or internal system access is claimed.</span><Info label="Research evidence boundary">Public sources have links, dates and scope in the source register. The original job-posting URL is pending direct verification. Hypotheses and estimates need research with the relevant teams.</Info></div>
    </section>
    <div className="research-key" aria-label="Evidence key">
      <span><Status>Sourced</Status> Public, scoped</span><span><Status>Hypothesis</Status> Untested</span><span><Status>Estimate</Status> Directional</span><span><Status>Sample</Status> Illustrative</span><span><span className="research-derived">Derived</span> Author's framework</span><span><Status>Blocked</Status> Internal evidence needed</span>
    </div>

    <section className="card research-section" id="research-pains">
      <SectionTitle n={1} title="Customer pain / research signals" caption="Six hypotheses from the current discovery frame. Select one to see the test and its prototype handoff."><Status>Hypothesis</Status></SectionTitle>
      <div className="research-split">
        <div className="research-pains" role="group" aria-label="Pain-point hypotheses">
          {CUSTOMER_PAINS.map((item, index) => <button key={item.pain} className="research-pain" aria-pressed={painIndex === index} onClick={() => setPainIndex(index)}><span className="research-number num">H{index + 1}</span><span>{item.pain}</span></button>)}
        </div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Hypothesis H{painIndex + 1} · confidence low</span><h3>{selectedPain.pain}</h3><dl><dt>Next validation</dt><dd>{selectedPain.test}</dd><dt>Prototype handoff</dt><dd>{painClaim.usedIn.map((route) => <button className="research-text-link" key={route} onClick={() => go(route)}>{route} <Arrow /></button>)}</dd></dl><button className="link" onClick={() => evidence([painClaim.id])}>Inspect claim and provenance <Arrow /></button></div>
      </div>
    </section>

    <section className="card research-section" id="research-journey">
      <SectionTitle n={2} title="The working-week spine" caption={`Active sample journey: ${activeGroup.name}. Change Group above to compare a different path.`}><Status>Sample</Status></SectionTitle>
      <div className="research-journey" role="group" aria-label={`${activeGroup.name} journey steps`}>
        {journey.steps.map((item) => <button key={item.id} className="research-step" data-on={item.on || undefined} aria-pressed={stepId === item.id} onClick={() => setStepId(item.id)}><span className="research-step-icon"><Icon k={item.id} size={17} /></span><small className="num">{item.n} / {item.on ? "On path" : "Available"}</small><b>{item.label}</b></button>)}
      </div>
      <div className="research-journey-detail" aria-live="polite"><div><span className="cap-l">{activeGroup.name} · Step {step.n}</span><h3>{step.short}</h3><p>{step.goal}. {step.task}</p>{step.friction && <span className="research-friction"><Icon k="priority" size={13} /> Possible friction: {step.friction}</span>}</div><RouteButton go={go} route={step.view}>Open {step.view === "today" ? "Today" : step.view}</RouteButton></div>
    </section>

    <section className="card research-section" id="research-context">
      <SectionTitle n={3} title="Public context matrix" caption="Public signals placed against four questions in the research frame. A filled cell opens its scoped source."><Label kind="src">Public context</Label></SectionTitle>
      <p className="research-note">This is an illustrative context map, not a competitor capability rating or an assessment of internal BCG tools. The job posting remains pending direct verification.</p>
      <div className="research-matrix-wrap" role="region" tabIndex={0} aria-label="Public context matrix; scroll horizontally on narrow screens">
        <div className="research-matrix">
          <div className="research-matrix-corner">Public source</div>{themes.map((theme) => <b key={theme}>{theme}</b>)}
          {SOURCE_LIST.filter((item) => item.key !== "posting").map((item) => <React.Fragment key={item.key}>
            <div className="research-matrix-source"><strong>{item.ref} · {SOURCES[item.key].kind}</strong><small>{item.scope}</small></div>
            {themes.map((theme) => { const matches = MARKET_SIGNALS.map((s, index) => ({ s, index })).filter(({ s, index }) => s.source === item.key && signalThemes[index] === theme); return <div className="research-matrix-cell" key={theme}>{matches.length ? matches.map(({ s, index }) => <button key={index} aria-pressed={signalIndex === index} onClick={() => setSignalIndex(index)} title={s.body}>{s.tag}</button>) : <span aria-label="No signal mapped">—</span>}</div>; })}
          </React.Fragment>)}
        </div>
      </div>
      <div className="research-inspector research-context-detail" aria-live="polite"><div><span className="cap-l">{source.ref} · {source.date} · {source.scope}</span><h3>{signal.tag}: {signal.stat} {signal.unit}</h3><p>{signal.body}</p></div><div className="row"><a className="btn small" href={source.url} target="_blank" rel="noreferrer">Read public source <Arrow /></a><RouteButton go={go} route="brief">Open decision brief</RouteButton></div></div>
    </section>

    <section className="card research-section" id="research-outcomes">
      <SectionTitle n={4} title="Outcome opportunity map" caption={`Top outcomes for ${activeGroup.name}, ranked by the current directional gap formula.`}><Status>Estimate</Status></SectionTitle>
      <div className="research-split research-outcome-split"><div className="research-outcomes" role="group" aria-label="Ranked outcomes">{ranked.map((item, index) => <button key={item.n} className="research-outcome" aria-pressed={selected.n === item.n} onClick={() => setFocus(item.n)}><span className="research-rank num">{String(index + 1).padStart(2, "0")}</span><span className="research-outcome-body"><b>{item.text}</b><span className="research-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (oppScore(item) / 20) * 100)}%` }} /></span></span><strong className="num">{oppScore(item).toFixed(1)}</strong></button>)}</div>
        <div className="research-inspector" aria-live="polite"><span className="cap-l">Outcome {selected.n} · {AREAS[selected.area].short}</span><h3>{selected.text}</h3><dl><dt>Importance / satisfaction</dt><dd className="num">{selected.imp.toFixed(1)} / {selected.sat.toFixed(1)} · estimated</dd><dt>Job step</dt><dd>{journey.steps[selected.step - 1].label}</dd><dt>Gap score</dt><dd className="num">{oppScore(selected).toFixed(1)} · importance + (importance − satisfaction)</dd></dl><RouteButton go={go} route="outcomes" primary>Open selected outcome</RouteButton></div>
      </div>
    </section>

    <section className="card research-section" id="research-recommendations">
      <SectionTitle n={5} title="Recommendations to test" caption="Three proposed moves from the existing framework. Each opens the working prototype." />
      <div className="research-recommendations">{RECOMMENDATIONS.map((item) => <article key={item.n}><span className="research-number num">0{item.n}</span><div><h3>{item.title}</h3><p>{item.body}</p><RouteButton go={go} route={item.view === "tools" ? "finder" : item.view}>Open {item.view === "tools" ? "tool finder" : item.view}</RouteButton></div></article>)}</div>
    </section>

    <section className="card research-section" id="research-trace">
      <SectionTitle n={6} title="Trace back to the prototype" caption="Every research element has a route to inspect. Group and selected outcome travel with you where supported." />
      <div className="research-trace" role="list">{trace.map((item) => <div role="listitem" key={item.title}><div><b>{item.title}</b><span>{item.basis}</span></div><button className="link" onClick={() => go(item.route)}>{item.action} <Arrow /></button></div>)}</div>
      <div className="research-validation"><Icon k="blocked" size={17} /><div><b>Validation gate</b><span>Internal baselines, employee interviews and a scored capability comparison remain blocked from this outside-in view.</span></div><RouteButton go={go} route="gates">Open decision gates</RouteButton></div>
    </section>
  </div>;
}
