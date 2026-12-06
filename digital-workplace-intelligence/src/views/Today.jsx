import React from "react";
import { GROUPS, SERVED_BAR } from "../data.js";
import { CLAIMS, QUESTIONS, VIEW_LABEL } from "../evidence.js";
import { dayStatus, FEEDS } from "../journey.js";
import { byN, cap, needsMet, waveOrder, sequenceFor, NONE, pct } from "../model.js";
import { WsHead, Status, Label, Arrow, Check, Id, Meter } from "../ui.jsx";

const STATE = { done: ["Done", "good"], next: ["Next", "info"], open: ["Open", ""], off: ["Not on path", ""], waiting: ["Waiting", "warn"] };
const openLabel = (s) => (s.view === "today" ? "Go to close-out" : (s.done ? "Reopen " : "Open ") + VIEW_LABEL[s.view]);

export default function Today({ ctx }) {
  const { status, group, setGroup, plan, go, openStep, days, patchDay, resetDay } = ctx;
  const { steps, next, active, ready, open, friction, lostNow, lostBase, closed } = status;
  const g = status.group;
  const started = status.doneCount > 0 || Object.keys(ctx.day.tools).length > 0;

  const order = waveOrder();
  const wave = order.findIndex((x) => x.id === group) + 1;
  const met = needsMet(g, plan.enabled), base = needsMet(g, NONE);
  const left = sequenceFor(g, plan.enabled);
  const pathCaps = [...new Set(steps.filter((s) => s.on && s.cap).map((s) => s.cap))];
  const earned = [...new Set(steps.filter((s) => s.done && s.cap).map((s) => s.cap))];
  const toAdd = earned.filter((id) => !plan.enabled.has(id));
  const act = (s) => (s.view === "today" ? document.getElementById("closeout")?.scrollIntoView({ block: "start" }) : openStep(s));
  const count = (st) => CLAIMS.filter((c) => c.status === st).length;

  return (
    <div className="ws hub">
      <WsHead crumb="Today" title={`${g.name}: today`} desc={g.who}>
        <Label>Sample day · no live BCG data</Label>
        <button className="btn small" disabled={!started && !closed} onClick={resetDay}>Reset this day</button>
      </WsHead>

      <div className="gswitch" role="tablist" aria-label="Group">
        {GROUPS.map((x) => {
          const st = x.id === group ? status : dayStatus(x.id, days[x.id]);
          return (
            <button key={x.id} role="tab" aria-selected={x.id === group} onClick={() => setGroup(x.id)}>
              <b>{x.name}</b><span>{st.priority}</span>
              <span className="num gs-p">{st.closed ? "Day closed" : `${st.doneCount} of ${st.pathCount} steps done`}</span>
            </button>
          );
        })}
      </div>

      <section className="cockpit" aria-label="Now" aria-live="polite">
        <div className="ck">
          <span className="cap-l">Today’s objective</span>
          <p className="ck-lead">{status.objective}</p>
          <p className="muted">Priority: {status.priority}</p>
          <div className="row ck-out">{status.outcomes.map((n) => <button key={n} className="oc" title={byN(n).text} onClick={() => { ctx.setFocus(n); go("outcomes"); }}><Id o={byN(n)} /></button>)}<span className="muted">Outcomes this day serves</span></div>
        </div>
        <div className="ck ck-next">
          <span className="cap-l">Next best action</span>
          {next ? (
            <>
              <p className="ck-lead"><span className="num">{next.n}.</span> {next.label}: {next.task}</p>
              <p className="muted">{next.friction ? `${next.friction}. ${next.measure}: ${next.lost} min today, ${next.after} after (sample).` : next.id === "close" && open.length === 0 ? "Every step on today’s path is done." : next.goal + "."}</p>
              <button className="btn primary" onClick={() => act(next)}>{openLabel(next)} <Arrow /></button>
            </>
          ) : (
            <>
              <p className="ck-lead">The day is closed.</p>
              <p className="muted">Carry today’s investments into the plan, or switch group to run another day.</p>
              <button className="btn" onClick={() => go("waves")}>Open Wave planner <Arrow /></button>
            </>
          )}
        </div>
        <div className="ck">
          <span className="cap-l">Active friction <Label>Sample</Label></span>
          {active ? <><p className="ck-big num">{active.lost} min</p><p>{active.friction}</p></> : <><p className="ck-big num good">0 open</p><p>Every friction point on today’s path has been handled.</p></>}
          <p className="muted num">{lostNow} min lost on today’s path{lostNow < lostBase ? `, was ${lostBase}` : ""}</p>
        </div>
        <div className="ck">
          <span className="cap-l">Ready to hand off</span>
          <p className={"ck-big num" + (ready.length ? " good" : "")}>{ready.length}</p>
          {ready.length ? <ul className="plain tight">{ready.slice(-3).map((r) => <li key={r.id}>{r.text}</li>)}</ul> : <p>Nothing yet. Finished steps appear here with what they produced.</p>}
          <button className="link" onClick={() => document.getElementById("closeout")?.scrollIntoView({ block: "start" })}>Go to close-out <Arrow /></button>
        </div>
      </section>

      <section aria-label="Day spine">
        <div className="sec-head"><h2>The day, step by step</h2><span className="muted num">{status.doneCount} of {status.pathCount} on today’s path done · {steps.filter((s) => !s.on).length} steps not on this group’s path</span></div>
        <ol className="spine">
          {steps.map((s) => (
            <li key={s.id} className={"sp " + s.state} aria-current={s.state === "next" ? "step" : undefined}>
              <div className="sp-top"><span className="sp-n num">{s.done ? <Check /> : s.n}</span><b>{s.label}</b><Status kind={STATE[s.state][1]}>{STATE[s.state][0]}</Status></div>
              <p className="sp-task">{s.task}</p>
              <p className="sp-meas num">{s.done ? s.result : s.lost ? `${s.lost} min today · ${s.after} after` : s.on ? "No minutes attached" : "Available if you need it"}</p>
              <button className={"btn small" + (s.state === "next" ? " primary" : "")} onClick={() => act(s)}>{openLabel(s)}</button>
            </li>
          ))}
        </ol>
      </section>

      <div className="hub-cols">
        <section className="card">
          <div className="sec-head"><h2>Friction sequence for {g.name.toLowerCase()}</h2><Label>Hypotheses · sample minutes</Label></div>
          <ol className="fseq">
            {friction.map((s) => (
              <li key={s.id} className={s.done ? "done" : ""}>
                <span className="fs-step">{s.label}</span>
                <span className="fs-text">{s.friction}<em>{s.measure}</em></span>
                <span className="fs-min num"><b>{s.done ? s.after : s.lost} min</b>{s.done && <s>{s.lost}</s>}</span>
                <button className="btn small" onClick={() => act(s)}>{s.done ? "Review" : "Handle"}</button>
              </li>
            ))}
          </ol>
          <div className="row pad"><button className="link" onClick={() => ctx.seeEvidence(["C-13", "C-14", "C-15", "C-16", "C-17", "C-21"])}>See the evidence behind these <Arrow /></button></div>
        </section>

        <section className="card">
          <div className="sec-head"><h2>Wave implication</h2><Label>Sample model</Label></div>
          <div className="wavebox">
            <div><span className="cap-l">Wave position</span><p className="ck-big num">{wave} of {order.length}</p></div>
            <div><span className="cap-l">Needs met with the plan</span><p className={"ck-big num" + (met >= SERVED_BAR ? " good" : "")}>{pct(met)}</p></div>
            <div><span className="cap-l">Left to the {pct(SERVED_BAR)} bar</span><p className="ck-big num">{left.length} {left.length === 1 ? "investment" : "investments"}</p></div>
          </div>
          <Meter now={met} base={base} bar={SERVED_BAR} served={met >= SERVED_BAR} />
          <p className="pad">{status.wave}</p>
          <ul className="capline">
            {pathCaps.map((id) => <li key={id}><Status kind={plan.enabled.has(id) ? "good" : ""}>{plan.enabled.has(id) ? "In plan" : "Not in plan"}</Status> {cap(id).name}</li>)}
          </ul>
          <div className="row pad"><button className="btn small" onClick={() => go("waves")}>Open Wave planner <Arrow /></button><button className="btn small" onClick={() => go("scorecard")}>Open Scorecard <Arrow /></button></div>
        </section>
      </div>

      <section className="card" id="closeout" tabIndex={-1}>
        <div className="sec-head"><h2>Close out</h2><Status kind={closed ? "good" : open.length ? "warn" : "info"}>{closed ? "Closed" : open.length ? "Waiting" : "Ready"}</Status></div>
        {ready.length === 0 && !closed && <div className="empty-state" role="status"><b>Nothing to hand off yet.</b><p>Complete a step on today’s path and its result will be listed here.</p></div>}
        {ready.length > 0 && (
          <ul className="handoffs">
            {ready.map((r) => <li key={r.id}><span className="fs-step">{r.label}</span><span>{r.text}</span>{r.cap && <span className="muted">{cap(r.cap).name}</span>}</li>)}
          </ul>
        )}
        {!closed && open.length > 0 && (
          <p className="blocked"><Status kind="warn">Waiting</Status><span>{open.length} step{open.length === 1 ? "" : "s"} on today’s path {open.length === 1 ? "is" : "are"} open: {open.map((s) => s.label).join(", ")}. <b>Next step</b> {open[0].label}: {open[0].task}.</span>
            <button className="btn small" onClick={() => openStep(open[0])}>{openLabel(open[0])}</button></p>
        )}
        {!closed && <div className="row pad"><button className="btn primary" disabled={open.length > 0} onClick={() => patchDay((d) => ({ ...d, closed: true }))}>Close out the day</button><span className="muted">{steps[7].task}.</span></div>}
        {closed && (
          <div className="closed" role="status">
            <p className="status"><Check /> Day closed for {g.name.toLowerCase()}. {lostBase - lostNow} of {lostBase} sample minutes returned and {ready.length} result{ready.length === 1 ? "" : "s"} handed off.</p>
            <div className="row pad">
              <button className="btn small primary" disabled={toAdd.length === 0} onClick={() => plan.setEnabled(new Set([...plan.enabled, ...toAdd]))}>
                {toAdd.length ? `Add today’s ${toAdd.length} investment${toAdd.length === 1 ? "" : "s"} to the plan` : "Today’s investments are in the plan"}</button>
              <button className="btn small" onClick={() => go("waves")}>Open Wave planner <Arrow /></button>
              <button className="btn small" onClick={() => patchDay((d) => ({ ...d, closed: false }))}>Reopen the day</button>
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <div className="sec-head">
          <h2>Data and evidence health</h2>
          <div className="row"><Status kind="good">{count("Sourced")} sourced</Status><Status kind="warn">{count("Needs validation")} to validate</Status><Status kind="info">{count("Sample")} sample</Status><Status kind="bad">{QUESTIONS.length} questions blocked</Status></div>
        </div>
        <p className="muted">Shared by every group. Nothing on this page reads a BCG system: each row says what the prototype uses in its place and what would replace it.</p>
        <div className="scroll">
          <table className="tbl stack feeds">
            <thead><tr><th>Data feed</th><th>Status</th><th>Confidence</th><th>Freshness</th><th>Limitation</th><th>Next step</th><th><span className="sr">Open</span></th></tr></thead>
            <tbody>
              {FEEDS.map((f) => (
                <tr key={f.id}>
                  <td>{f.name}<span className="muted fd-used">Used by: {f.used}</span></td>
                  <td data-label="Status"><Status>{f.mode}</Status></td>
                  <td data-label="Confidence"><Status>{f.confidence}</Status></td>
                  <td data-label="Freshness">{f.fresh}</td>
                  <td data-label="Limitation">{f.limit}</td>
                  <td data-label="Next step">{f.next}</td>
                  <td data-label="Open"><button className="btn small" onClick={() => (f.claims ? ctx.seeEvidence(f.claims) : go(f.view, { back: "today" }))}>{VIEW_LABEL[f.view]}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
