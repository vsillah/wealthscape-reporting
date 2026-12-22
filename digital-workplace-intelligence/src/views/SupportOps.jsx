import React from "react";
import { ACTIONS, ASSUMPTIONS, LIMITS, QUEUES, REGIONS, SCENARIOS, availableStaff, evaluate, overLimit, rebalance, recommended } from "../supportOpsModel.js";
import { Filter, Icon, Info, Label, Status, WsHead } from "../ui.jsx";
import "./SupportOps.css";

const hours = (n) => (n < 10 ? n.toFixed(1) : Math.round(n)) + " h";
const percent = (n) => Math.round(n * 100) + "%";
const dollars = (n) => "$" + n.toFixed(2);

const KPIS = [
  { key: "timeLost", name: "User time lost", per: "per issue", show: hours, limit: `Limit ${LIMITS.timeLost} h`, tip: "Work time a user loses to one issue, from the survey sent when it closes. It’s an estimate, and issues nobody reports don’t show up." },
  { key: "fcr", name: "Fixed on first contact", per: "of issues the team handles", show: percent, limit: `Floor ${percent(LIMITS.fcr)}`, tip: "Fully fixed the first time, with no hand-off or reopen. Closing issues early can inflate it, so read it with the reopen rate." },
  { key: "resolve", name: "Time to resolve", per: "average", show: hours, limit: `Limit ${LIMITS.resolve} h`, tip: "From opened to confirmed fixed. A good average can hide one slow queue, so the slowest is named below it." },
  { key: "csat", name: "Satisfaction", per: "positive ratings", show: (n) => Math.round(n) + "%", limit: `Floor ${LIMITS.csat}%`, tip: "Share of positive ratings after an issue closes. Check it by region: a strong total can hide a weak one." },
  { key: "cost", name: "Cost to serve", per: "per user this month", show: dollars, limit: `Limit ${dollars(LIMITS.cost)}`, tip: "Team pay plus the one-off cost of cover or engineering, divided by users supported. Read it with satisfaction and time lost." },
  { key: "reopen", name: "Issues that come back", per: "of all issues", show: percent, limit: `Limit ${percent(LIMITS.reopen)}`, tip: "Reopened or raised again. It sits beside the automation share, because an assistant can close issues it hasn’t solved." },
];

function Kpi({ k, now, before, changed, note }) {
  const over = overLimit(k.key, now);
  const moved = changed && k.show(now) !== k.show(before);
  return (
    <div className={"so-kpi" + (over ? " over" : "")}>
      <div className="so-kpi-name">{k.name}<Info label={k.name}>{k.tip}</Info></div>
      <div className="so-kpi-value num">{k.show(now)}</div>
      <div className="so-kpi-per">{k.per}</div>
      <div className="so-kpi-foot">
        <Status kind={over ? "bad" : "good"} sem={over ? "priority" : "done"}>{over ? "Needs a decision" : "Within limit"}</Status>
        <span className="num">{k.limit}</span>
      </div>
      <div className="so-kpi-note num">{moved ? `Was ${k.show(before)} with no action` : note || (changed ? "No change" : "")}</div>
    </div>
  );
}

const SCALE = 1.5; // the load bar runs from 0 to 150% of capacity
function Queue({ q, canAdd, onMove }) {
  const over = q.load > LIMITS.load;
  const extra = [q.borrowed && `${q.borrowed} borrowed`, q.cover && `${q.cover} cover`].filter(Boolean).join(", ");
  return (
    <li className="so-queue">
      <div className="so-queue-name"><b>{q.name}</b><span className="num">{Math.round(q.demand)} h of work, {Math.round(q.capacity)} h of capacity</span></div>
      <div className="so-load">
        <div className="so-bar" role="img" aria-label={`${q.name}: ${percent(q.load)} of capacity used. Limit ${percent(LIMITS.load)}.`}>
          <i className={over ? "over" : ""} style={{ width: Math.min(100, (q.load / SCALE) * 100) + "%" }} />
          <span style={{ left: (LIMITS.load / SCALE) * 100 + "%" }} />
        </div>
        <span className="so-load-value num">{over && <Icon k="priority" size={13} />}<b>{percent(q.load)}</b></span>
        <span className="so-wait num">{hours(q.resolve)} to resolve</span>
      </div>
      <div className="so-staff">
        <button className="btn small" aria-label={`Take one person off ${q.name}`} disabled={q.people <= 1} onClick={() => onMove(q.id, -1)}>−</button>
        <span className="num" aria-live="polite"><b>{q.people}</b> {q.people === 1 ? "person" : "people"}{extra && <small>{extra}</small>}</span>
        <button className="btn small" aria-label={`Add one person to ${q.name}`} disabled={!canAdd} onClick={() => onMove(q.id, 1)}>+</button>
      </div>
    </li>
  );
}

const same = (a, b) => QUEUES.every((q) => a[q.id] === b[q.id]);

export default function SupportOps({ state, setState }) {
  const { scenarioId, staff, actions } = state;
  const setStaff = (value) => setState((previous) => ({ ...previous, staff: typeof value === "function" ? value(previous.staff) : value }));
  const setActions = (value) => setState((previous) => ({ ...previous, actions: typeof value === "function" ? value(previous.actions) : value }));
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  const start = availableStaff(scenarioId);
  const before = evaluate(scenarioId);
  const now = evaluate(scenarioId, staff, actions);
  const plan = recommended(scenarioId);
  const count = (s) => Object.values(s).reduce((a, b) => a + b, 0);
  const free = count(start) - count(staff);
  const changed = actions.length > 0 || !same(staff, start);
  const isPlan = same(staff, plan.staff) && actions.length === plan.actions.length && plan.actions.every((a) => actions.includes(a));
  const focus = QUEUES.find((q) => q.id === scenario.focus);
  const red = KPIS.filter((k) => overLimit(k.key, now.kpi[k.key]));
  const crowded = now.queues.filter((q) => q.load > LIMITS.load);

  const pick = (id) => setState({ scenarioId: id, staff: availableStaff(id), actions: [] });
  const reset = () => { setStaff(start); setActions([]); };
  const move = (id, by) => setStaff((s) => ({ ...s, [id]: s[id] + by }));
  const toggle = (id) => setActions((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const moves = QUEUES.map((q) => [q, plan.staff[q.id] - start[q.id]]).filter(([, n]) => n);

  return (
    <div className="ws so">
      <WsHead crumb="Operations" title="Support operations" desc="See where support is falling behind, move people to where the work is, and decide what to fix, fund or stop.">
        <Label>Sample data</Label>
        <button className="btn small" disabled={!changed} onClick={reset}>Start over</button>
      </WsHead>

      <Filter label="What’s happening" value={scenarioId} onChange={pick} options={SCENARIOS.map((s) => [s.id, s.name])} />

      <section className="card so-brief">
        <div><h2>What happened</h2><p>{scenario.happened}</p></div>
        <div><h2>Where it breaks</h2><p>{scenario.breaks}</p></div>
        <div className="so-call">
          <h2>Recommended call</h2>
          <p>{scenario.why}</p>
          {(moves.length > 0 || plan.actions.length > 0) && <>
            <ul>
              {moves.length > 0 && <li>{moves.map(([q, n]) => `${q.name} ${n > 0 ? "+" : "−"}${Math.abs(n)}`).join(", ")}</li>}
              {plan.actions.map((a) => <li key={a}><b>{ACTIONS[a].kind}:</b> {ACTIONS[a].name.toLowerCase()}</li>)}
            </ul>
            <button className="btn small primary" disabled={isPlan} onClick={() => { setStaff(plan.staff); setActions(plan.actions); }}>{isPlan ? "Plan applied" : "Apply this plan"}</button>
          </>}
        </div>
      </section>

      <p className="so-verdict" role="status">
        <Icon k={red.length || crowded.length ? "priority" : "done"} size={16} />
        <span>{red.length
          ? <><b>{red.length} of {KPIS.length} measures {red.length === 1 ? "needs" : "need"} a decision:</b> {red.map((k) => k.name.toLowerCase()).join(", ")}.</>
          : <b>All {KPIS.length} measures are within their limits.</b>}
          {crowded.length > 0 && <> Over {percent(LIMITS.load)} of capacity: {crowded.map((q) => q.name.toLowerCase()).join(", ")}.</>}</span>
      </p>

      <section className="so-kpis" aria-label="Service measures">
        {KPIS.map((k) => <Kpi key={k.key} k={k} now={now.kpi[k.key]} before={before.kpi[k.key]} changed={changed}
          note={k.key === "resolve" ? `Slowest: ${now.slowest.name.toLowerCase()}, ${hours(now.slowest.resolve)}` : k.key === "reopen" ? `Assistant closes ${percent(now.kpi.auto)}` : null} />)}
      </section>

      <div className="so-work">
        <section className="card">
          <div className="sec-head">
            <h2>Workload by queue <Info label="Workload">Hours of work this week against the hours the people on that queue have. The line marks {percent(LIMITS.load)}. Past it, waits climb fast. Borrowed people work at {percent(ASSUMPTIONS.borrowedSpeed)} of a specialist’s speed.</Info></h2>
            <div className="row">
              {free > 0 && <Status sem="priority" kind="warn">{free} unassigned</Status>}
              <button className="btn small" onClick={() => setStaff(rebalance(scenarioId, start, actions))}>Balance the team</button>
            </div>
          </div>
          <ul className="so-queues">{now.queues.map((q) => <Queue key={q.id} q={q} canAdd={free > 0} onMove={move} />)}</ul>
          <p className="muted">To move someone, take them off one queue, then add them to another.</p>
        </section>

        <section className="card">
          <h2>Fix, fund or stop</h2>
          {scenario.actions.length === 0
            ? <p className="muted so-none">No action is needed this week.</p>
            : <>
              <p className="muted">Applies to {focus.name.toLowerCase()}.</p>
              <ul className="so-actions">{scenario.actions.map((id) => (
                <li key={id}><label>
                  <input type="checkbox" checked={actions.includes(id)} onChange={() => toggle(id)} />
                  <span><b>{ACTIONS[id].kind}: {ACTIONS[id].name.toLowerCase()}</b><small>{ACTIONS[id].effect}</small></span>
                </label></li>
              ))}</ul>
            </>}
        </section>
      </div>

      <section className="card">
        <div className="sec-head"><h2>Satisfaction by queue and region</h2><span className="muted">Below {LIMITS.csat}% is flagged</span></div>
        <div className="scroll">
          <table className="tbl so-regions">
            <thead><tr><th scope="col">Queue</th>{REGIONS.map((r) => <th scope="col" key={r.id}>{r.name}</th>)}</tr></thead>
            <tbody>{now.queues.map((q) => (
              <tr key={q.id}><td>{q.name}</td>{q.regions.map((r) => (
                <td key={r.id} className="num">{r.csat < LIMITS.csat ? <span className="so-low"><Icon k="priority" size={13} />{Math.round(r.csat)}%<span className="sr"> below the floor</span></span> : Math.round(r.csat) + "%"}</td>
              ))}</tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <details className="card fold">
        <summary>How the sample works</summary>
        <ul className="so-notes">
          <li>Every figure is invented. A pilot would replace them with ticket, survey, staffing and cost data.</li>
          <li>The team has {QUEUES.reduce((n, q) => n + q.home, 0)} specialists supporting {ASSUMPTIONS.users.toLocaleString("en-US")} users. Each spends {ASSUMPTIONS.ticketHours} hours a week on issues.</li>
          <li>A queue’s wait grows with its load. Overloaded queues also fix less on first contact and see more issues come back.</li>
          <li>Every speed or cost measure sits beside a quality measure, so a gain in one can’t hide a loss in the other.</li>
          <li>Limits are set before the week starts. Crossing one calls for a decision: fix, fund or stop.</li>
        </ul>
      </details>
    </div>
  );
}
