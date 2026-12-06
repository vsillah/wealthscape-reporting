import React, { useState } from "react";
import { AREAS, OUTCOMES, CAPABILITIES, GROUPS, SCORECARD, CALC_DEFAULTS, EFFORT_UNITS, WORKDAY } from "../data.js";
import { metOver, minutesLost, effortUnits, totalEffort, sequenceFor, needsMet, NONE, pct } from "../model.js";
import { Label, Src, Arrow, Meter, WsHead, Status, Icon } from "../ui.jsx";

const inArea = (k) => OUTCOMES.filter((o) => o.area === k);

function Lens({ label, now, base, unit, lowerIsBetter, neutral, note, blocked }) {
  const moved = now !== base;
  const better = !neutral && (lowerIsBetter ? now < base : now > base);
  return (
    <div className={"lens" + (moved && better ? " good" : "")}>
      <div className="tl"><Icon k={blocked ? "blocked" : moved && better ? "done" : "open"} size={12} />{label}</div>
      <div className="lv num">{now}{unit}</div>
      <div className="tf num">{moved ? <>Today {base}{unit}</> : "No change from today"}</div>
      <div className="tf">{note}</div>
      {blocked && <Status sem="blocked">{blocked}</Status>}
    </div>
  );
}

export default function Scorecard({ ctx }) {
  const { plan, go, group } = ctx;
  const { enabled, setEnabled } = plan;
  const g = GROUPS.find((x) => x.id === group);
  const p = (outs, en) => Math.round(metOver(outs, en) * 100);
  const samplePlan = () => {
    const ids = new Set(enabled);
    WORKDAY.forEach((m) => ids.add(m.cap));
    sequenceFor(GROUPS.find((g) => g.id === "leaders"), ids).forEach((s) => ids.add(s.c.id));
    setEnabled(ids);
  };

  const [v, setV] = useState(CALC_DEFAULTS);
  const set = (k) => (e) => setV({ ...v, [k]: Number(e.target.value) });
  const people = v.employees * (v.regularShare / 100);
  const hours = people * v.hoursPerWeek * v.weeks * (v.redirected / 100);
  const plus10 = people * v.hoursPerWeek * v.weeks * 0.1;
  const big = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.round(n / 1000) + "K");

  return (
    <div className="ws">
      <WsHead crumb="Plan" title="Scorecard" desc="Four lenses that move with the plan.">
        <Label>Sample model</Label>
        {enabled.size === 0
          ? <button className="btn small primary" onClick={samplePlan}>Load a sample plan</button>
          : <button className="btn small" onClick={() => setEnabled(new Set())}>Reset the plan</button>}
        <button className="btn small" onClick={() => go("waves")}>Edit in the wave planner <Arrow /></button>
      </WsHead>
      {enabled.size === 0 && <p className="blocked"><Status>Not started</Status> Nothing is in the plan yet, so every lens shows today’s sample baseline. Load a sample plan or apply moves in Workday.</p>}

      <section className="lenses" aria-live="polite">
        <Lens label="Experience" now={p(OUTCOMES, enabled)} base={p(OUTCOMES, NONE)} unit="%" note="Needs met across all 20 outcomes" />
        <Lens label="Productivity" now={minutesLost(enabled)} base={minutesLost(NONE)} unit=" min" lowerIsBetter note="Lost to friction in the sample workday" />
        <Lens label="Resilience" now={p(inArea("ops"), enabled)} base={p(inArea("ops"), NONE)} unit="%" note="Needs met on service and recovery outcomes" />
        <Lens label="Cost to serve" now={effortUnits(enabled)} base={0} unit={" of " + totalEffort} neutral note="Effort units committed." blocked="Needs run-cost data" />
        <Lens label={g.name} now={Math.round(needsMet(g, enabled) * 100)} base={Math.round(needsMet(g, NONE) * 100)} unit="%" note="Needs met for the group in context" />
      </section>

      <section className="card">
        <div className="sec-head"><h2>By area: what each gains and what it costs</h2><button className="btn small" onClick={() => ctx.seeEvidence(["C-19", "C-23"])}>See evidence</button></div>
        <div className="scroll" style={{ marginTop: 16 }}>
          <table className="tbl stack areas">
            <thead><tr><th>Area</th><th>Outcomes</th><th>Needs met today</th><th>With the plan</th><th>Investments on</th><th>Effort units</th></tr></thead>
            <tbody>
              {Object.entries(AREAS).map(([k, a]) => {
                const outs = inArea(k);
                const caps = CAPABILITIES.filter((c) => c.area === k);
                const on = caps.filter((c) => enabled.has(c.id));
                const now = metOver(outs, enabled), base = metOver(outs, NONE);
                return (
                  <tr key={k}>
                    <td><span className={"dot " + a.tone} style={{ display: "inline-block", marginRight: 8 }} />{a.name}</td>
                    <td data-label="Outcomes" className="num">{outs.length}</td>
                    <td data-label="Needs met today" className="num">{pct(base)}</td>
                    <td data-label="With the plan"><span className="inl"><Meter now={now} base={base} bar={0.8} served={now >= 0.8} /><b className="num">{pct(now)}</b></span></td>
                    <td data-label="Investments on" className="num">{on.length} of {caps.length}</td>
                    <td data-label="Effort units" className="num">{on.reduce((s, c) => s + EFFORT_UNITS[c.effort], 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <details className="card fold">
        <summary>Measure definitions <b className="num">{SCORECARD.length}</b><span className="muted"> The six measures that would replace the sample values with BCG’s own</span></summary>
        <div className="scroll" style={{ marginTop: 16 }}>
          <table className="tbl stack">
            <thead><tr><th>Measure</th><th>What it tells leadership</th><th>How it is collected</th><th>Cadence</th></tr></thead>
            <tbody>{SCORECARD.map((m) => <tr key={m.measure}><td>{m.measure}</td><td data-label="What it tells leadership">{m.tells}</td><td data-label="How it is collected">{m.how}</td><td data-label="Cadence">{m.cadence}</td></tr>)}</tbody>
          </table>
        </div>
      </details>

      <details className="card fold">
        <summary>One lever: where AI-saved time goes <Label>Illustration</Label><span className="muted"> Built from public figures and two stated assumptions</span></summary>
        <p className="muted pad">The headcount is BCG’s. The share of regular users and the hours saved come from BCG’s cross-company survey. The redirected share is an assumption to test.</p>
        <div className="calc">
          <div>
            <div className="field"><label htmlFor="f-emp">Employees <output className="num">{v.employees.toLocaleString("en-US")}</output></label>
              <input id="f-emp" type="range" min="10000" max="40000" step="1000" value={v.employees} onChange={set("employees")} /><small>BCG reports 33,000-plus employees. <Src id="clientZero" /></small></div>
            <div className="field"><label htmlFor="f-reg">Regular users saving time <output className="num">{v.regularShare}%</output></label>
              <input id="f-reg" type="range" min="10" max="90" step="1" value={v.regularShare} onChange={set("regularShare")} /><small>42% report about eight hours saved a week. <Src id="aiAtWork" />, cross-company</small></div>
            <div className="field"><label htmlFor="f-hrs">Hours saved per week <output className="num">{v.hoursPerWeek}</output></label>
              <input id="f-hrs" type="range" min="1" max="12" step="1" value={v.hoursPerWeek} onChange={set("hoursPerWeek")} /></div>
            <div className="field" style={{ marginBottom: 0 }}><label htmlFor="f-red">Saved time reaching client value <output className="num">{v.redirected}%</output></label>
              <input id="f-red" type="range" min="0" max="100" step="5" value={v.redirected} onChange={set("redirected")} /><small>Assumption. {v.weeks} working weeks a year, also assumed.</small></div>
          </div>
          <div className="result" aria-live="polite">
            <Label>Illustration</Label>
            <div className="big num" style={{ marginTop: 10 }}>{big(hours)}</div>
            <p>hours a year reaching client value under these inputs.</p>
            <p>Each 10 points of saved time redirected adds about <b className="num">{big(plus10)}</b> hours a year.</p>
          </div>
        </div>
      </details>
    </div>
  );
}
