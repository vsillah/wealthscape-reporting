import React from "react";
import { WORKDAY, RECOMMENDATIONS, CAPABILITIES } from "../data.js";
import { byN, cap, minutesLost, NONE } from "../model.js";
import { Label, Arrow, Check, AreaChip } from "../ui.jsx";

export default function Workday({ plan, go, setTool }) {
  const { enabled, toggle, setEnabled } = plan;
  const today = minutesLost(NONE);
  const now = minutesLost(enabled);
  const dayCaps = WORKDAY.map((m) => m.cap);
  const applied = dayCaps.filter((id) => enabled.has(id)).length;
  const applyAll = () => setEnabled(new Set([...enabled, ...dayCaps]));
  const resetDay = () => setEnabled(new Set([...enabled].filter((id) => !dayCaps.includes(id))));

  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">Recommendation</p>
        <h1>Run the Digital Workplace as one portfolio, scored on the BCGer’s workday.</h1>
        <p className="lede">A BCGer’s day runs through a device, a room, a set of collaboration tools, a support channel and a close-out. Friction tends to sit where those meet. This prototype follows one day, shows the tools that remove each point of friction, and plans the investment in waves.</p>
      </section>

      <section>
        <div className="daybar">
          <div>
            <h2>One day, six points of friction</h2>
            <p className="sub">Apply a move to see what the BCGer experiences after it, and how many minutes come back.</p>
            <div className="row" style={{ marginTop: 12 }}><Label>Illustrative day · sample minutes</Label></div>
          </div>
          <div className="daytotal" aria-live="polite">
            <div className="tl">Minutes lost to friction today</div>
            <div className="dt num"><b>{now}</b>{now !== today && <s>{today}</s>}</div>
            <div className="tf">{applied} of {WORKDAY.length} moves applied</div>
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn small primary" onClick={applyAll} disabled={applied === WORKDAY.length}>Apply all moves</button>
              <button className="btn small" onClick={resetDay} disabled={applied === 0}>Reset</button>
            </div>
          </div>
        </div>

        <ol className="day">
          {WORKDAY.map((m) => {
            const on = enabled.has(m.cap);
            const c = cap(m.cap);
            const o = byN(m.outcome);
            return (
              <li key={m.t} className={"moment" + (on ? " on" : "")}>
                <div className="when num">{m.t}</div>
                <div className="what">
                  <div className="row"><h3>{m.title}</h3><AreaChip area={m.area} /></div>
                  <p>{on ? m.after : m.today}</p>
                  <div className="mmeasure">
                    <span className="lost" aria-hidden="true"><i style={{ width: ((on ? m.lostAfter : m.lostToday) / 45) * 100 + "%" }} /></span>
                    <span className="num"><b>{on ? m.lostAfter : m.lostToday} min</b> {on && <s>{m.lostToday}</s>}</span>
                    <span className="mname">{m.measure}</span>
                  </div>
                </div>
                <div className="act">
                  <button className={"btn small" + (on ? " done" : "")} aria-pressed={on} onClick={() => toggle(m.cap)}>
                    {on ? <><Check /> {c.name}</> : <>Apply: {c.name}</>}
                  </button>
                  {m.tool && <button className="link" onClick={() => { setTool(m.tool); go("tools"); }}>Try the tool <Arrow /></button>}
                  <span className="oc">Outcome {o.n}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <div className="head"><p className="eyebrow">Three moves</p><h2>Each move has a working exhibit behind it</h2></div>
        <div className="recs" style={{ marginTop: 20 }}>
          {RECOMMENDATIONS.map((r) => (
            <article className="rec" key={r.n}>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
              <div><button className="btn small" onClick={() => go(r.view)}>Open <Arrow /></button></div>
            </article>
          ))}
        </div>
        <p className="cap" style={{ marginTop: 14 }}>Moves applied here carry into the wave planner and the scorecard. {CAPABILITIES.length} sample investments are available in total.</p>
      </section>
    </div>
  );
}
