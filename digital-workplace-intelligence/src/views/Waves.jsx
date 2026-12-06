import React, { useMemo } from "react";
import { GROUPS, CAPABILITIES, SERVED_BAR, EFFORT_UNITS } from "../data.js";
import { byN, ratio, needsMet, waveOrder, sequenceFor, effortUnits, NONE, pct } from "../model.js";
import { Label, Check, AreaChip, Id, Meter } from "../ui.jsx";

export default function Waves({ plan, group, setGroup }) {
  const { enabled, toggle, setEnabled } = plan;
  const order = useMemo(waveOrder, []);
  const g = GROUPS.find((x) => x.id === group);
  const base = needsMet(g, NONE);
  const now = needsMet(g, enabled);
  const served = now >= SERVED_BAR;
  const steps = sequenceFor(g, enabled);                      // what is still recommended
  const applied = CAPABILITIES.filter((c) => enabled.has(c.id) && g.outcomes.some((n) => c.lifts[n]));
  const wave = order.findIndex((x) => x.id === g.id) + 1;
  const applySeq = () => setEnabled(new Set([...enabled, ...steps.map((s) => s.c.id)]));
  const servedCount = order.filter((x) => needsMet(x, enabled) >= SERVED_BAR).length;

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">Sequencing</p>
        <h2>Choose a group to see the investment sequence that brings it to full adoption</h2>
        <p className="sub">Groups are ordered by how much of what they need is already met, so {order[0].name.toLowerCase()} go first. Each wave finishes before the next begins. Investments are shared, so a step applied for one group also moves the others.</p>
        <div className="row" style={{ marginTop: 14 }}><Label>Sample groups and investments</Label><span className="cap" style={{ margin: 0 }}>Real groups come from the survey, formed by shared needs.</span></div>
      </section>

      <section>
        <div className="groups" role="tablist" aria-label="Groups in wave order">
          {order.map((x, i) => {
            const n = needsMet(x, enabled);
            return (
              <button key={x.id} role="tab" aria-selected={x.id === group} className={"gcard" + (n >= SERVED_BAR ? " served" : "")} onClick={() => setGroup(x.id)}>
                <span className="gw">Wave {i + 1}</span>
                <b>{x.name}</b>
                <Meter now={n} bar={SERVED_BAR} served={n >= SERVED_BAR} />
                <span className="gp num">{pct(n)} of needs met</span>
              </button>
            );
          })}
        </div>
        <p className="summary" aria-live="polite" style={{ marginTop: 14 }}>
          <b>{servedCount} of {order.length} groups</b> reach the {pct(SERVED_BAR)} bar with {enabled.size} investment{enabled.size === 1 ? "" : "s"} in the plan, using {effortUnits(enabled)} effort units.
          {enabled.size > 0 && <> <button className="link" onClick={() => setEnabled(new Set())}>Reset the plan</button></>}
        </p>
      </section>

      <section className="planner">
        <div className="panel">
          <div className="row" style={{ justifyContent: "space-between" }}><h3>{g.name}</h3><span className="tag">Wave {wave}</span></div>
          <p className="cap" style={{ marginTop: 4 }}>{g.who}</p>
          <div className="bigmeter">
            <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <span><b className="bm num">{pct(now)}</b> of needs met</span>
              {served && <span className="tag src">Fully served</span>}
            </div>
            <Meter now={now} base={base} bar={SERVED_BAR} served={served} />
            <div className="mrow"><span className="num">Today {pct(base)}</span><span className="num">Bar {pct(SERVED_BAR)}</span></div>
          </div>
          <h4 className="h4">What this group needs</h4>
          <ul className="needs">
            {g.outcomes.map(byN).map((o) => {
              const r = ratio(o, enabled);
              return (
                <li key={o.n} className={r >= SERVED_BAR ? "met" : ""}>
                  <Id o={o} /><span>{o.text}</span>
                  <span className="nbar"><i style={{ width: pct(r) }} /></span>
                  <span className="num np">{pct(r)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="panel">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h3>Recommended sequence</h3>
            {steps.length > 0 && <button className="btn small primary" onClick={applySeq}>Apply all {steps.length} step{steps.length === 1 ? "" : "s"}</button>}
          </div>
          <p className="cap" style={{ marginTop: 4 }}>Ordered by needs met gained per unit of effort. S is 1 unit, M is 2, L is 3.</p>

          {applied.length > 0 && (
            <ul className="seq done-list">
              {applied.map((c) => (
                <li key={c.id}>
                  <span className="sn ok"><Check /></span>
                  <div><b>{c.name}</b> <span className="eff">{c.effort}</span><div className="sd"><AreaChip area={c.area} /> In the plan</div></div>
                  <button className="btn small" onClick={() => toggle(c.id)}>Remove</button>
                </li>
              ))}
            </ul>
          )}

          {steps.length > 0 ? (
            <ol className="seq">
              {steps.map((s, i) => (
                <li key={s.c.id}>
                  <span className="sn num">{i + 1}</span>
                  <div>
                    <b>{s.c.name}</b> <span className="eff" title="Relative effort">{s.c.effort}</span>
                    <div className="sd"><AreaChip area={s.c.area} /> {s.c.body}</div>
                    <div className="sd num">Lifts outcome{s.lifts.length === 1 ? "" : "s"} {s.lifts.join(", ")} · +{Math.round(s.gain * 100)} points · reaches {pct(s.after)}{s.after >= SERVED_BAR ? ", clears the bar" : ""}</div>
                  </div>
                  <button className="btn small" onClick={() => toggle(s.c.id)}>Apply</button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="okmsg">{served ? `${g.name} are fully served. This wave can close and the next can start.` : "No remaining sample investment lifts this group further. It needs a new one."}</p>
          )}
          {steps.length > 0 && <p className="cap" style={{ marginTop: 10 }}>{steps.length} step{steps.length === 1 ? "" : "s"}, {steps.reduce((a, s) => a + EFFORT_UNITS[s.c.effort], 0)} effort units, to bring {g.name.toLowerCase()} from {pct(now)} to {pct(steps[steps.length - 1].after)}.</p>}
        </div>
      </section>
    </div>
  );
}
