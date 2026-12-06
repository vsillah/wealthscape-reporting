import React, { useMemo, useState } from "react";
import { AREAS, JOB_MAP, OUTCOMES, GROUPS, CAPABILITIES } from "../data.js";
import { oppScore, byN, fmt1 } from "../model.js";
import { Label, Arrow, Id } from "../ui.jsx";

export default function Outcomes({ focus, setFocus, go, setGroup }) {
  const [area, setArea] = useState("all");
  const [step, setStep] = useState(0);
  const ranked = useMemo(() => [...OUTCOMES].sort((a, b) => oppScore(b) - oppScore(a)), []);
  const match = (o) => (area === "all" || o.area === area) && (!step || o.step === step);
  const shown = ranked.filter(match);
  const sel = byN(focus);
  const groups = GROUPS.filter((g) => g.outcomes.includes(sel.n));
  const caps = CAPABILITIES.filter((c) => c.lifts[sel.n]);
  const tone = (o) => AREAS[o.area].tone;

  // Matrix geometry: importance 7.5–10 on x, satisfaction 2–7.5 on y.
  const W = 520, H = 372, L = 46, R = 14, T = 14, B = 40;
  const x = (v) => L + ((v - 7.5) / 2.5) * (W - L - R);
  const y = (v) => H - B - ((v - 2) / 5.5) * (H - T - B);
  const plan = () => { if (groups[0]) setGroup(groups[0].id); go("waves"); };

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">What BCGers are trying to get done</p>
        <h2>The widest gaps run across the portfolio, from fixing problems in flow to seeing cost next to experience</h2>
        <p className="sub">Twenty outcomes across devices, rooms, collaboration, meetings, service operations and economics. Each is scored on how much it matters and how well it is served today. Outcomes that matter a lot and are served poorly rank first.</p>
        <div className="row" style={{ marginTop: 14 }}><Label>Scores are directional estimates</Label><span className="cap" style={{ margin: 0 }}>A survey of BCGers would replace every score on this page.</span></div>
      </section>

      <section>
        <div className="filters" role="group" aria-label="Filter by area">
          <button className="chip" aria-pressed={area === "all"} onClick={() => setArea("all")}>All areas</button>
          {Object.entries(AREAS).map(([k, p]) => (
            <button key={k} className="chip" aria-pressed={area === k} onClick={() => setArea(k)}><span className={"dot " + p.tone} />{p.short}</button>
          ))}
        </div>
        <div className="exhibit" style={{ marginTop: 16 }}>
          <div className="panel">
            <h3>Importance against satisfaction</h3>
            <p className="cap">Select a point. The shaded zone holds the most underserved outcomes.</p>
            <svg className="matrix" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scatter of outcomes by importance and satisfaction">
              <polygon className="zone" points={`${x(8)},${y(2)} ${x(10)},${y(6)} ${x(10)},${y(2)}`} />
              {[8, 8.5, 9, 9.5, 10].map((v) => <g key={"x" + v}><line className="grid" x1={x(v)} x2={x(v)} y1={T} y2={H - B} /><text className="axis" x={x(v)} y={H - B + 16} textAnchor="middle">{fmt1(v)}</text></g>)}
              {[2, 3, 4, 5, 6, 7].map((v) => <g key={"y" + v}><line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text className="axis" x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
              <text className="axis" x={(L + W - R) / 2} y={H - 6} textAnchor="middle">Importance to the employee →</text>
              <text className="axis" x={12} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`}>Satisfaction today →</text>
              <text className="zone-l" x={x(10) - 8} y={y(4.6)} textAnchor="end">Most underserved</text>
              {OUTCOMES.map((o) => (
                <g key={o.n} className={"pt " + tone(o) + (match(o) ? "" : " dim") + (o.n === focus ? " on" : "")}
                   transform={`translate(${x(o.imp)} ${y(o.sat)})`} tabIndex={0} role="button" aria-label={`Outcome ${o.n}: ${o.text}`}
                   onClick={() => setFocus(o.n)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFocus(o.n); } }}>
                  <circle r={o.n === focus ? 12 : 10} /><text>{o.n}</text>
                </g>
              ))}
            </svg>
            <div className="detail">
              <div className="pick"><span className="rank"><Id o={sel} /></span><b>{sel.text}</b></div>
              <dl>
                <dt>Area</dt><dd>{AREAS[sel.area].name}</dd>
                <dt>Step of the week</dt><dd>{JOB_MAP[sel.step - 1].step}: {JOB_MAP[sel.step - 1].goal.toLowerCase()}</dd>
                <dt>Matters most to</dt><dd>{groups.map((g) => g.name).join(", ") || "All groups"}</dd>
                <dt>Would lift it</dt><dd>{caps.map((c) => c.name).join(", ")}</dd>
              </dl>
              <div><button className="btn small" onClick={plan}>Plan it in a wave <Arrow /></button></div>
            </div>
          </div>
          <div className="panel">
            <h3>Ranked by size of gap</h3>
            <p className="cap">Gap score = importance + (importance − satisfaction). {shown.length} of {OUTCOMES.length} shown.</p>
            <div className="scroll">
              <table className="rank">
                <thead><tr><th></th><th>Outcome</th><th className="r">Imp.</th><th className="r">Sat.</th><th className="r">Gap</th></tr></thead>
                <tbody>
                  {shown.map((o) => (
                    <tr key={o.n} className={o.n === focus ? "on" : ""} onClick={() => setFocus(o.n)}>
                      <td><Id o={o} /></td>
                      <td>{o.text}</td>
                      <td className="r num">{fmt1(o.imp)}</td>
                      <td className="r num">{fmt1(o.sat)}</td>
                      <td className="r num"><span className="bar-s" style={{ width: (oppScore(o) - 10) * 7 }} /><b>{fmt1(oppScore(o))}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="head"><h2>The outcomes follow a BCGer’s week from planning to close-out</h2><p className="sub">Select a step to see the outcomes that belong to it.</p></div>
        <div className="steps" style={{ marginTop: 18 }}>
          {JOB_MAP.map((s) => {
            const n = OUTCOMES.filter((o) => o.step === s.n).length;
            return (
              <button key={s.n} className="step" aria-pressed={step === s.n} onClick={() => setStep(step === s.n ? 0 : s.n)}>
                <span className="sn num">Step {s.n}</span><b>{s.step}</b><small>{s.goal}</small><em>{n} outcome{n === 1 ? "" : "s"}</em>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
