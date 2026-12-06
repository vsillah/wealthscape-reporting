import React, { useMemo, useState } from "react";
import { AREAS, JOB_MAP, OUTCOMES, GROUPS, CAPABILITIES } from "../data.js";
import { oppScore, byN, fmt1 } from "../model.js";
import { WsHead, MStrip, Label, Arrow, Id, usePage, Pager, Empty } from "../ui.jsx";

export default function Outcomes({ ctx }) {
  const { focus, setFocus, go, group, setGroup } = ctx;
  const [area, setArea] = useState("all");
  const [step, setStep] = useState(0);
  const [mine, setMine] = useState(false);
  const g = GROUPS.find((x) => x.id === group);
  const ranked = useMemo(() => [...OUTCOMES].sort((a, b) => oppScore(b) - oppScore(a)), []);
  const match = (o) => (area === "all" || o.area === area) && (!step || o.step === step) && (!mine || g.outcomes.includes(o.n));
  const shown = ranked.filter(match);
  const pg = usePage(shown, 8);
  const reset = (fn) => (v) => { fn(v); pg.setPage(0); };
  const clear = () => { setArea("all"); setStep(0); setMine(false); pg.setPage(0); };
  const sel = byN(focus);
  const groups = GROUPS.filter((x) => x.outcomes.includes(sel.n));
  const caps = CAPABILITIES.filter((c) => c.lifts[sel.n]);
  const tone = (o) => AREAS[o.area].tone;
  const under = OUTCOMES.filter((o) => oppScore(o) >= 14).length;

  const W = 520, H = 372, L = 46, R = 14, T = 14, B = 40;
  const x = (v) => L + ((v - 7.5) / 2.5) * (W - L - R);
  const y = (v) => H - B - ((v - 2) / 5.5) * (H - T - B);
  const planIt = () => { if (groups[0] && !groups.some((x) => x.id === group)) setGroup(groups[0].id); go("waves"); };

  return (
    <div className="ws">
      <WsHead crumb="Understand" title="Outcomes" desc="What BCGers are trying to get done across the portfolio, ranked by how much each matters and how well it is served today.">
        <Label>Scores are directional estimates</Label>
      </WsHead>
      <MStrip groups={[
        { label: "Outcomes", items: [{ v: OUTCOMES.length, k: "across six areas" }, { v: under, k: "most underserved", kind: "warn" }] },
        { label: "Widest gap", items: [{ v: fmt1(oppScore(ranked[0])), k: "outcome " + ranked[0].n + ", " + AREAS[ranked[0].area].short.toLowerCase() }] },
        { label: "Selected", items: [{ v: fmt1(oppScore(sel)), k: "gap score, outcome " + sel.n }, { v: fmt1(sel.imp) + " / " + fmt1(sel.sat), k: "importance / satisfaction" }] },
      ]} />

      <section className="card">
        <div className="fbar">
          <div className="fgroup"><label className="fg-l" htmlFor="o-area">Area</label>
            <select id="o-area" value={area} onChange={(e) => reset(setArea)(e.target.value)}><option value="all">All areas</option>{Object.entries(AREAS).map(([k, a]) => <option key={k} value={k}>{a.name}</option>)}</select></div>
          <div className="fgroup"><label className="fg-l" htmlFor="o-step">Step of the week</label>
            <select id="o-step" value={step} onChange={(e) => reset(setStep)(Number(e.target.value))}><option value={0}>All steps</option>{JOB_MAP.map((s) => <option key={s.n} value={s.n}>{s.n}. {s.step}</option>)}</select></div>
          <div className="fgroup"><span className="fg-l">Group</span><button className="chip" aria-pressed={mine} onClick={() => reset(setMine)(!mine)}>Only {g.name.toLowerCase()}</button></div>
          <span className="fcount num">{shown.length} of {OUTCOMES.length} outcomes</span>
        </div>

        <div className="exhibit">
          <div>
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
              <div className="pick"><Id o={sel} /><b>{sel.text}</b></div>
              <dl>
                <dt>Area</dt><dd>{AREAS[sel.area].name}</dd>
                <dt>Step</dt><dd>{JOB_MAP[sel.step - 1].step}: {JOB_MAP[sel.step - 1].goal.toLowerCase()}</dd>
                <dt>Matters to</dt><dd>{groups.map((x) => x.name).join(", ") || "All groups"}</dd>
                <dt>Lifted by</dt><dd>{caps.map((c) => c.name).join(", ")}</dd>
              </dl>
              <div className="row"><button className="btn small primary" onClick={planIt}>Plan it in a wave <Arrow /></button><button className="btn small" onClick={() => ctx.seeEvidence(["C-19"])}>See evidence</button></div>
            </div>
          </div>
          <div>
            {shown.length === 0 ? <Empty title="No outcomes match these filters." onClear={clear}>Change the area, step or group filter.</Empty> : (
              <div className="scroll">
                <table className="rank">
                  <thead><tr><th></th><th>Outcome</th><th className="r">Imp.</th><th className="r">Sat.</th><th className="r">Gap</th></tr></thead>
                  <tbody>{pg.rows.map((o) => (
                    <tr key={o.n} className={o.n === focus ? "on" : ""} onClick={() => setFocus(o.n)}>
                      <td><Id o={o} /></td><td>{o.text}</td>
                      <td className="r num">{fmt1(o.imp)}</td><td className="r num">{fmt1(o.sat)}</td>
                      <td className="r num"><span className="bar-s" style={{ width: (oppScore(o) - 10) * 7 }} /><b>{fmt1(oppScore(o))}</b></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <Pager pg={pg} noun="outcomes" />
            <p className="muted">Gap score = importance + (importance − satisfaction).</p>
          </div>
        </div>
      </section>
    </div>
  );
}
