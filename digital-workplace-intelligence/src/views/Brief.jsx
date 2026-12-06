import React, { useState } from "react";
import { DECISION, GATES, GROUPS, CAPABILITIES, SERVED_BAR, SOURCES } from "../data.js";
import { CLAIMS, claimById, sourceRef, VIEW_LABEL } from "../evidence.js";
import { needsMet, waveOrder, minutesLost, effortUnits, NONE, pct } from "../model.js";
import { WsHead, MStrip, Filter, Status, Label, Arrow, Icon, Info, More } from "../ui.jsx";

const EVIDENCE_FILTER = [["all", "All"], ["Sourced", "Sourced"], ["open", "Unvalidated"]];
const passes = (c, f) => f === "all" || (f === "Sourced" ? c.status === "Sourced" : c.status !== "Sourced");

function ClaimRow({ c, ctx }) {
  const s = c.source && sourceRef(c.source);
  return (
    <li className="claim-row">
      <button className="cid" onClick={() => ctx.seeEvidence([c.id])} title="Open in the claim ledger">{c.id}</button>
      <span>{c.text}</span>
      <span className="claim-meta"><Status>{c.status}</Status>{s ? <a href={SOURCES[c.source].url} target="_blank" rel="noreferrer" title={SOURCES[c.source].label}>{s.ref} · {s.date}</a> : <Status>{c.type}</Status>}</span>
    </li>
  );
}

export default function Brief({ ctx }) {
  const { plan, group, go } = ctx;
  const [mode, setMode] = useState("reason");
  const [ev, setEv] = useState("all");
  const order = waveOrder();
  const g = GROUPS.find((x) => x.id === group);
  const served = order.filter((x) => needsMet(x, plan.enabled) >= SERVED_BAR).length;
  const count = (st) => CLAIMS.filter((c) => c.status === st).length;
  const lostNow = minutesLost(plan.enabled), lostBase = minutesLost(NONE);

  const byWorkspace = [
    { view: "workday", text: `Six friction points in one sample day cost ${lostBase} minutes.` },
    { view: "outcomes", text: "The widest gaps run across areas, from fixing problems in flow to seeing cost next to experience." },
    { view: "finder", text: "Four tools show the action, the response and the measure behind each move." },
    { view: "waves", text: `${order[0].name} are closest to fully served and go first.` },
    { view: "scorecard", text: "Four lenses move with the plan. Cost to serve is blocked until run-cost data is available." },
    { view: "claims", text: `${CLAIMS.length} claims: ${count("Sourced")} sourced, ${count("Needs validation")} need validation, ${count("Sample")} sample.` },
  ];

  return (
    <div className="ws">
      <WsHead crumb="Decide" title="Decision brief" desc="The decision, the recommendation and the next gate.">
        <Label>Proposal · outside-in</Label>
      </WsHead>

      <section className="decision" aria-label="Decision">
        <div className="d-q"><span className="cap-l"><Icon k="hypothesis" size={13} />Decision question</span><p>{DECISION.question}</p></div>
        <div className="d-r"><span className="cap-l"><Icon k="done" size={13} />Recommendation</span><h2>{DECISION.recommendation}</h2><More summary="What this means">{DECISION.context}</More></div>
        <div className="d-a">
          <div><span className="cap-l"><Icon k="handoff" size={13} />Leadership ask</span><p>{DECISION.ask}</p></div>
          <div className="d-gate"><span className="cap-l"><Icon k="close" size={13} />Next gate</span><p><b>{GATES[0].day} · {GATES[0].phase}</b> <Info label={`${GATES[0].day} gate`}>{GATES[0].decision}</Info></p><div className="row"><Status>{GATES[0].status}</Status><button className="link" onClick={() => go("gates")}>Review gates <Arrow /></button></div></div>
        </div>
      </section>

      <MStrip live groups={[
        { label: "Plan", items: [{ v: `${plan.enabled.size}/${CAPABILITIES.length}`, k: "investments" }, { v: effortUnits(plan.enabled), k: "effort units" }] },
        { label: "Adoption", tag: "Sample", items: [{ v: `${served}/${order.length}`, k: "groups at the bar", kind: served ? "good" : "" }, { v: pct(needsMet(g, plan.enabled)), k: g.name.toLowerCase() + " needs met" }] },
        { label: "Workday", tag: "Sample", items: [{ v: lostNow + " min", k: "lost to friction", kind: lostNow < lostBase ? "good" : "", from: lostNow < lostBase ? lostBase : null }] },
        { label: "Evidence", items: [{ v: count("Sourced"), k: "sourced", kind: "good" }, { v: count("Needs validation"), k: "to validate", kind: "warn" }, { v: count("Sample"), k: "sample" }] },
      ]} />

      <section className="card">
        <div className="fbar">
          <Filter label="View" value={mode} onChange={setMode} options={[["reason", "By recommendation"], ["workspace", "By workspace"]]} />
          {mode === "reason" && <Filter label="Evidence" value={ev} onChange={setEv} options={EVIDENCE_FILTER} />}
        </div>

        {mode === "reason" && (
          <ol className="reasons">
            {DECISION.reasons.map((r, i) => {
              const signals = r.signals.map(claimById).filter((c) => passes(c, ev));
              return (
                <li key={r.id}>
                  <span className="rn num">{i + 1}</span>
                  <div className="r-body">
                    <h3><em>{r.label}.</em> {r.sentence}</h3>
                    <div className="r-support">
                      <details>
                        <summary>Observed signals <b className="num">{signals.length}</b></summary>
                        <p className="pad r-why">{r.body}</p>
                        {signals.length ? <ul className="claims">{signals.map((c) => <ClaimRow key={c.id} c={c} ctx={ctx} />)}</ul>
                          : <p className="muted pad">No signals match this evidence filter.</p>}
                      </details>
                      <details>
                        <summary>Decision implications <b className="num">{r.implications.length}</b></summary>
                        <ul className="impl">{r.implications.map((m) => (
                          <li key={m.text}><span>{m.text}</span><button className="btn small" onClick={() => go(m.view)}>Open {VIEW_LABEL[m.view]} <Arrow /></button></li>
                        ))}</ul>
                      </details>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {mode === "workspace" && (
          <ul className="impl by-ws">
            {byWorkspace.map((w) => (
              <li key={w.view}><b>{VIEW_LABEL[w.view]}</b><span>{w.text}</span><button className="btn small" onClick={() => go(w.view)}>Open <Arrow /></button></li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="sec-head"><h2>Decision gates</h2><button className="link" onClick={() => go("gates")}>Open gate review <Arrow /></button></div>
        <div className="gates">
          {GATES.map((gt) => (
            <article className="card gate" key={gt.id}>
              <div className="row between"><b><Icon k="close" size={13} /> {gt.day} · {gt.phase}</b><Status>{gt.status}</Status></div>
              <details><summary>Decision and criteria <b className="num">{gt.criteria.length}</b></summary><p className="pad">{gt.decision}</p><ul className="plain">{gt.criteria.map((c) => <li key={c}>{c}</li>)}</ul></details>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
