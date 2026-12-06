import React, { useState } from "react";
import { WORKDAY, AREAS } from "../data.js";
import { byN, cap, minutesLost, NONE } from "../model.js";
import { WsHead, MStrip, Filter, Label, Arrow, Check, AreaChip, Empty } from "../ui.jsx";

const TOOL_VIEW = { finder: "finder", rooms: "rooms", handoff: "handoff", support: "support" };

export default function Workday({ ctx }) {
  const { plan, go } = ctx;
  const { enabled, toggle, setEnabled } = plan;
  const [area, setArea] = useState("all");
  const [state, setState] = useState("all");
  const today = minutesLost(NONE), now = minutesLost(enabled);
  const dayCaps = WORKDAY.map((m) => m.cap);
  const applied = dayCaps.filter((id) => enabled.has(id)).length;
  const open = WORKDAY.filter((m) => !enabled.has(m.cap));
  const worst = open.slice().sort((a, b) => b.lostToday - a.lostToday)[0];
  const rows = WORKDAY.filter((m) => (area === "all" || m.area === area) && (state === "all" || (state === "applied") === enabled.has(m.cap)));
  const areas = [...new Set(WORKDAY.map((m) => m.area))];

  return (
    <div className="ws">
      <WsHead crumb="Understand" title="Workday friction" desc="One BCGer’s day across device, collaboration, room, support and close-out. Apply a move to see what changes and how many minutes come back.">
        <Label>Illustrative day · sample minutes</Label>
        <button className="btn small primary" onClick={() => setEnabled(new Set([...enabled, ...dayCaps]))} disabled={applied === WORKDAY.length}>Apply all moves</button>
        <button className="btn small" onClick={() => setEnabled(new Set([...enabled].filter((id) => !dayCaps.includes(id))))} disabled={applied === 0}>Reset day</button>
      </WsHead>

      <MStrip live groups={[
        { label: "Friction", tag: "Sample", items: [{ v: now + " min", k: "lost today", kind: now < today ? "good" : "", from: now < today ? today : null }, { v: today - now + " min", k: "returned" }] },
        { label: "Moves", items: [{ v: `${applied}/${WORKDAY.length}`, k: "applied", kind: applied === WORKDAY.length ? "good" : "" }, { v: open.length, k: "open" }] },
        { label: "Largest open friction", items: [{ v: worst ? worst.lostToday + " min" : "None", k: worst ? worst.title : "Every move is applied", kind: worst ? "warn" : "good" }] },
      ]} />

      <section className="card">
        <div className="fbar">
          <Filter label="Area" value={area} onChange={setArea} options={[["all", "All"], ...areas.map((a) => [a, AREAS[a].short, AREAS[a].tone])]} />
          <Filter label="State" value={state} onChange={setState} options={[["all", "All"], ["open", "Open"], ["applied", "Applied"]]} />
          <span className="fcount num">{rows.length} of {WORKDAY.length} moments</span>
        </div>
        {rows.length === 0 ? <Empty title="No moments match these filters." onClear={() => { setArea("all"); setState("all"); }}>Change the area or state to see the day.</Empty> : (
          <ol className="day">
            {rows.map((m) => {
              const on = enabled.has(m.cap); const c = cap(m.cap); const o = byN(m.outcome);
              return (
                <li key={m.t} className={"moment" + (on ? " on" : "")}>
                  <div className="when num">{m.t}</div>
                  <div className="what">
                    <div className="row"><h3>{m.title}</h3><AreaChip area={m.area} /><span className="muted">Outcome {o.n}</span></div>
                    <p>{on ? m.after : m.today}</p>
                  </div>
                  <div className="mmeasure">
                    <span className="mname">{m.measure}</span>
                    <span className="num mval"><b>{on ? m.lostAfter : m.lostToday} min</b>{on && <s>{m.lostToday}</s>}</span>
                    <span className="lost" aria-hidden="true"><i style={{ width: ((on ? m.lostAfter : m.lostToday) / 45) * 100 + "%" }} /></span>
                  </div>
                  <div className="act">
                    <button className={"btn small" + (on ? " done" : " primary")} aria-pressed={on} onClick={() => toggle(m.cap)}>{on ? <><Check /> {c.name}</> : <>Apply: {c.name}</>}</button>
                    {m.tool && <button className="link" onClick={() => go(TOOL_VIEW[m.tool])}>Try the tool <Arrow /></button>}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <p className="muted">Moves applied here carry into the wave planner and the scorecard.</p>
    </div>
  );
}
