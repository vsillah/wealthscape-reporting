import React, { useState } from "react";
import { AREAS, OUTCOMES, CAPABILITIES, GROUPS, SCORECARD, CALC_DEFAULTS, EFFORT_UNITS, WORKDAY } from "../data.js";
import { metOver, minutesLost, effortUnits, totalEffort, sequenceFor, NONE, pct } from "../model.js";
import { Label, Src, Arrow, Meter } from "../ui.jsx";

const inArea = (k) => OUTCOMES.filter((o) => o.area === k);

function Lens({ label, now, base, unit, lowerIsBetter, neutral, note }) {
  const moved = now !== base;
  const better = !neutral && (lowerIsBetter ? now < base : now > base);
  return (
    <div className={"lens" + (moved && better ? " good" : "")}>
      <div className="tl">{label}</div>
      <div className="lv num">{now}{unit}</div>
      <div className="tf num">{moved ? <>Today {base}{unit}</> : "No change from today"}</div>
      <div className="tf">{note}</div>
    </div>
  );
}

export default function Scorecard({ plan, go }) {
  const { enabled, setEnabled } = plan;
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
    <div className="view">
      <section className="head">
        <p className="eyebrow">Portfolio scorecard</p>
        <h2>One scorecard shows experience, productivity, resilience and cost to serve moving together</h2>
        <p className="sub">The four lenses below respond to the investments in the plan. Baselines are sample values from this prototype’s model. BCG’s real baselines would be set in the first 60 days.</p>
        <div className="row" style={{ marginTop: 14 }}>
          <Label>Sample model</Label>
          <span className="cap num" style={{ margin: 0 }}>{enabled.size} of {CAPABILITIES.length} investments in the plan</span>
          {enabled.size === 0
            ? <button className="btn small primary" onClick={samplePlan}>Load a sample plan</button>
            : <button className="btn small" onClick={() => setEnabled(new Set())}>Reset the plan</button>}
          <button className="btn small" onClick={() => go("waves")}>Edit in the wave planner <Arrow /></button>
        </div>
      </section>

      <section className="lenses" aria-live="polite">
        <Lens label="Experience" now={p(OUTCOMES, enabled)} base={p(OUTCOMES, NONE)} unit="%" note="Needs met across all 20 outcomes" />
        <Lens label="Productivity" now={minutesLost(enabled)} base={minutesLost(NONE)} unit=" min" lowerIsBetter note="Lost to friction in the sample workday" />
        <Lens label="Resilience" now={p(inArea("ops"), enabled)} base={p(inArea("ops"), NONE)} unit="%" note="Needs met on service and recovery outcomes" />
        <Lens label="Cost to serve" now={effortUnits(enabled)} base={0} unit={" of " + totalEffort} neutral note="Effort units committed. Run-cost data replaces this." />
      </section>

      <section>
        <div className="head"><h2>Each area shows what it gains and what it costs</h2>
          <p className="sub">Needs met is the share of each area’s outcomes that are served. Effort is the relative size of the investments switched on.</p></div>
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

      <section>
        <div className="head"><h2>Six measures would replace the sample values with BCG’s own</h2></div>
        <div className="scroll" style={{ marginTop: 16 }}>
          <table className="tbl stack">
            <thead><tr><th>Measure</th><th>What it tells leadership</th><th>How it is collected</th><th>Cadence</th></tr></thead>
            <tbody>{SCORECARD.map((m) => <tr key={m.measure}><td>{m.measure}</td><td data-label="What it tells leadership">{m.tells}</td><td data-label="How it is collected">{m.how}</td><td data-label="Cadence">{m.cadence}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="head"><p className="eyebrow">One lever among several</p><h2>Where AI-saved time goes is worth measuring too</h2>
          <p className="sub">An illustration built from public figures. The headcount is BCG’s. The share of regular users and the hours saved come from BCG’s cross-company survey. The redirected share is an assumption to test.</p></div>
        <div className="panel calc" style={{ marginTop: 18, padding: 24 }}>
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
      </section>
    </div>
  );
}
