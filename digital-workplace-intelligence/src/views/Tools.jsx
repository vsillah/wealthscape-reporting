import React, { useEffect, useMemo, useState } from "react";
import { TOOLS, SERVED_BAR } from "../data.js";
import { cap, byN, ratio, NONE, pct } from "../model.js";
import { Label, Check, Arrow, Tile, AreaChip } from "../ui.jsx";

const TABS = [
  { id: "finder", label: "Tool finder" },
  { id: "rooms", label: "Room readiness" },
  { id: "handoff", label: "Case handoff" },
  { id: "support", label: "Support in flow" },
];

// Reveals items one at a time, so a check reads as work being done.
function useReveal(total, runKey) {
  const [st, setSt] = useState({ key: 0, n: 0 });
  useEffect(() => {
    if (!runKey) return undefined;
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setSt({ key: runKey, n: total }); return undefined; }
    setSt({ key: runKey, n: 0 });
    const t = setInterval(() => setSt((s) => (s.key !== runKey || s.n >= total ? s : { key: runKey, n: s.n + 1 })), 320);
    return () => clearInterval(t);
  }, [runKey, total]);
  return st.key === runKey ? st.n : 0; // only the current run counts
}

// Shared frame: what the BCGer does, what the system returns, which measure moves.
function Frame({ title, does, returns, moves, capId, outcome, plan, tiles, children }) {
  const c = cap(capId);
  const o = byN(outcome);
  const on = plan.enabled.has(capId);
  return (
    <section className="tool">
      <div className="head"><h2>{title}</h2></div>
      <dl className="strip">
        <div><dt>The BCGer does</dt><dd>{does}</dd></div>
        <div><dt>The system returns</dt><dd>{returns}</dd></div>
        <div><dt>The measure that moves</dt><dd>{moves}</dd></div>
      </dl>
      <div className="bench">
        <div className="panel stage">{children}</div>
        <aside className="side">
          <div className="row" style={{ justifyContent: "space-between" }}><h3>Measured outcome</h3><Label>Sample data</Label></div>
          <div className="tiles">{tiles}</div>
          <div className="invest">
            <div className="tl">Investment behind this tool</div>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b>{c.name}</b><AreaChip area={c.area} />
            </div>
            <p className="cap" style={{ margin: "6px 0 10px" }}>Serves outcome {o.n}. Needs met today {pct(ratio(o, NONE))}, with this in place {pct(ratio(o, new Set([capId])))}. The bar is {pct(SERVED_BAR)}.</p>
            <button className={"btn small" + (on ? " done" : " primary")} aria-pressed={on} onClick={() => plan.toggle(capId)}>
              {on ? <><Check /> In the plan</> : "Add to the plan"}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

// ─── 1. Trusted tool finder with a reuse-before-build check ─────────────────────
function Finder({ plan }) {
  const T = TOOLS.finder;
  const [q, setQ] = useState("Market sizing");
  const [reused, setReused] = useState(0);
  const [built, setBuilt] = useState(0);
  const [avoided, setAvoided] = useState(0);
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState("");

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return T.agents
      .filter((a) => words.every((w) => (a.tags + " " + a.name + " " + a.does).toLowerCase().includes(w)))
      .sort((a, b) => (b.reviewed - a.reviewed) || (b.runs - a.runs));
  }, [q]);
  const trusted = results.filter((a) => a.reviewed);
  const search = (v) => { setQ(v); setChecking(false); setMsg(""); };
  const use = (a, viaCheck) => {
    setReused(reused + 1);
    if (viaCheck) setAvoided(avoided + 1);
    setChecking(false);
    setMsg(`Opened ${a.name}. Counted as reuse${viaCheck ? ", and one duplicate build avoided" : ""}.`);
  };
  const buildAnyway = () => { setBuilt(built + 1); setChecking(false); setMsg("New build started. It is logged as new, with the similar tools it was shown."); };
  const total = reused + built;

  return (
    <Frame plan={plan} capId="finder" outcome={1}
      title="A BCGer finds a trusted tool in one search and is offered reuse before building"
      does="Describes the task, picks a reviewed tool, or asks to build a new one."
      returns="Tools ranked by review status and use, and a check that shows matches before a new build."
      moves="Time to find a trusted tool, and the share of work done with shared tools."
      tiles={<>
        <Tile label="Time to find a trusted tool" value={results.length ? "About 1 min" : T.baseline.findMin + " min"} from={`Today ${T.baseline.findMin} min`} good={results.length > 0} />
        <Tile label="Reuse rate this session" value={total ? pct(reused / total) : "—"} from={`Starting point ${T.baseline.reuseRate}%`} good={total > 0 && reused / total > T.baseline.reuseRate / 100} />
        <Tile label="Duplicate builds avoided" value={avoided} note={`${reused} reused · ${built} built new`} good={avoided > 0} />
      </>}>
      <label className="fl" htmlFor="finder-q">What do you need to do?</label>
      <input id="finder-q" className="input" value={q} onChange={(e) => search(e.target.value)} placeholder="Describe the task" autoComplete="off" />
      <div className="row" style={{ marginTop: 10 }}>
        {T.tasks.map((t) => <button key={t} className="chip" aria-pressed={q === t} onClick={() => search(t)}>{t}</button>)}
      </div>

      <div className="rhead"><span>{results.length} tool{results.length === 1 ? "" : "s"} found · {trusted.length} reviewed</span><Label>Sample catalog</Label></div>
      <ul className="agents">
        {results.map((a) => (
          <li key={a.id} className={a.reviewed ? "" : "weak"}>
            <div>
              <div className="row"><b>{a.name}</b><span className={"tag " + (a.reviewed ? "src" : "est")}>{a.reviewed ? "Reviewed" : "Not reviewed"}</span></div>
              <p>{a.does}</p>
              <p className="meta num">{a.team} · {a.runs.toLocaleString("en-US")} runs · {a.rating.toFixed(1)} rating · Data: {a.data}</p>
            </div>
            <button className="btn small" onClick={() => use(a, false)}>Use this</button>
          </li>
        ))}
        {results.length === 0 && <li className="empty">Nothing published matches. Building new is the right call here.</li>}
      </ul>

      {!checking && <button className="btn small" style={{ marginTop: 12 }} onClick={() => { setChecking(true); setMsg(""); }}>Build a new tool for this</button>}
      {checking && (
        <div className="callout" role="status">
          <b>{trusted.length ? `Before you build: ${trusted.length} reviewed tool${trusted.length === 1 ? "" : "s"} already do${trusted.length === 1 ? "es" : ""} this.` : "No reviewed tool does this yet."}</b>
          <p>{trusted.length ? "Using one keeps its fixes and reviews working for you." : "A new build would fill a gap."}</p>
          <div className="row">
            {trusted.slice(0, 2).map((a) => <button key={a.id} className="btn small primary" onClick={() => use(a, true)}>Use {a.name} instead</button>)}
            <button className="btn small" onClick={buildAnyway}>Build anyway</button>
          </div>
        </div>
      )}
      {msg && <p className="status" role="status"><Check /> {msg}</p>}
    </Frame>
  );
}

// ─── 2. Meeting and workshop readiness ──────────────────────────────────────────
const STATE_LABEL = { ok: "Healthy", warn: "Degraded", fail: "Fault" };

function Rooms({ plan }) {
  const T = TOOLS.rooms;
  const [roomId, setRoomId] = useState("bos");
  const [run, setRun] = useState(0);
  const [action, setAction] = useState(null); // null | "moved" | "tech"
  const [found, setFound] = useState(0);
  const room = T.list.find((r) => r.id === roomId);
  const checks = Object.entries(room.checks);
  const shown = useReveal(checks.length, run);
  const done = run > 0 && shown >= checks.length;
  const faulty = checks.some(([, s]) => s !== "ok");
  const ready = done && (!faulty || action === "moved");

  const pick = (id) => { setRoomId(id); setRun(0); setAction(null); };
  useEffect(() => { if (done && faulty) setFound((f) => f + 1); }, [done]); // count each fault found ahead of time

  const delay = !done ? "Unknown" : ready ? "0 min" : action === "tech" ? "0 min if fixed in time" : T.baseline.delayMin + " min";
  return (
    <Frame plan={plan} capId="rooms" outcome={9}
      title="A convener checks the room an hour ahead and moves the session before the client arrives"
      does="Picks the room for a client session and runs a readiness check."
      returns="The state of display, camera, microphone, network and the remote view, with a fix."
      moves="Meeting start delay, and whether remote participants can take part."
      tiles={<>
        <Tile label="Projected start delay" value={delay} from={`Unchecked rooms today ${T.baseline.delayMin} min`} good={ready} />
        <Tile label="Remote participants can hear and see" value={!done ? "Unknown" : ready ? "Yes" : "No"} good={ready} />
        <Tile label="Faults found before the meeting" value={found} note="This session" good={found > 0} />
      </>}>
      <div className="fl">Room for the 13:00 client workshop</div>
      <div className="row">
        {T.list.map((r) => <button key={r.id} className="chip" aria-pressed={roomId === r.id} onClick={() => pick(r.id)}>{r.name} · {r.seats} seats</button>)}
        <Label>Sample rooms</Label>
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={() => { setAction(null); setRun(run + 1); }}>{run ? "Run the check again" : "Run readiness check"}</button>
        {run > 0 && !done && <span className="cap" style={{ margin: 0 }}>Checking {room.name}…</span>}
      </div>

      {run > 0 && (
        <ul className="checks">
          {checks.map(([name, s], i) => (
            <li key={name} className={i < shown ? s : "pending"}>
              <span className="lamp" aria-hidden="true" />
              <span>{name}</span>
              <span className="st">{i < shown ? STATE_LABEL[s] : "Checking"}</span>
            </li>
          ))}
        </ul>
      )}

      {done && !faulty && <p className="status" role="status"><Check /> {room.name} is ready. Nothing to do.</p>}
      {done && faulty && !action && (
        <div className="callout warn" role="status">
          <b>{room.name} is not ready.</b>
          <p>{room.note}</p>
          <div className="row">
            <button className="btn small primary" onClick={() => setAction("moved")}>Move session to {room.alt}</button>
            <button className="btn small" onClick={() => setAction("tech")}>Send a technician</button>
          </div>
        </div>
      )}
      {action === "moved" && <p className="status" role="status"><Check /> Session moved to {room.alt}, which passed every check. The invite is updated and the fault is logged with the check results.</p>}
      {action === "tech" && <p className="status" role="status"><Check /> A technician has the fault and the check results. {room.alt} is held as a backup until the fix is confirmed.</p>}
    </Frame>
  );
}

// ─── 3. Case-context handoff ────────────────────────────────────────────────────
function Handoff({ plan }) {
  const T = TOOLS.handoff;
  const [role, setRole] = useState(T.roles[0]);
  const [made, setMade] = useState(false);
  const [done, setDone] = useState(() => new Set());
  const tasks = T.tasks[role];
  const flip = (t) => setDone((p) => { const n = new Set(p); n.has(t) ? n.delete(t) : n.add(t); return n; });
  const pick = (r) => { setRole(r); setDone(new Set()); };
  const confirmed = tasks.filter((t) => done.has(t)).length;

  return (
    <Frame plan={plan} capId="handoff" outcome={3}
      title="A consultant joining mid-case gets a briefing with every decision linked to its source"
      does="Joins a case, picks a role and asks for a briefing."
      returns="Where the case stands, decisions made, open questions with owners, and first tasks."
      moves="Time to productive on a new case."
      tiles={<>
        <Tile label="Time to productive" value={made ? T.baseline.daysAfter + " day" : T.baseline.daysToday + " days"} from={`Today ${T.baseline.daysToday} days`} good={made} />
        <Tile label="Decisions linked to a source" value={made ? `${T.decisions.length} of ${T.decisions.length}` : "—"} good={made} />
        <Tile label="First tasks confirmed" value={made ? `${confirmed} of ${tasks.length}` : "—"} good={made && confirmed === tasks.length} />
      </>}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><b>{T.caseName}</b><p className="cap" style={{ margin: "2px 0 0" }}>{T.caseLine}</p></div>
        <Label>Sample case</Label>
      </div>
      <div className="fl" style={{ marginTop: 14 }}>You are joining as</div>
      <div className="row">
        {T.roles.map((r) => <button key={r} className="chip" aria-pressed={role === r} onClick={() => pick(r)}>{r}</button>)}
        <button className="btn primary" onClick={() => setMade(true)}>{made ? "Briefing ready" : "Generate my briefing"}</button>
      </div>

      {made && (
        <div className="brief">
          <div><h4>Where the case stands</h4><ul>{T.stands.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h4>Decisions already made</h4>
            <ul>{T.decisions.map((d) => <li key={d.text}>{d.text} <span className="srcref">{d.src}</span></li>)}</ul></div>
          <div><h4>Open questions</h4>
            <ul>{T.open.map((d) => <li key={d.text}>{d.text} <span className="srcref">Owner: {d.owner}</span></li>)}</ul></div>
          <div><h4>Your first 48 hours as {role.toLowerCase()}</h4>
            <ul className="todo">{tasks.map((t, i) => (
              <li key={t}><label htmlFor={"task-" + i}><input id={"task-" + i} type="checkbox" checked={done.has(t)} onChange={() => flip(t)} /> <span>{t}</span></label></li>
            ))}</ul></div>
          {confirmed === tasks.length && <p className="status" role="status"><Check /> First tasks confirmed. The project leader can see you are up to speed.</p>}
        </div>
      )}
    </Frame>
  );
}

// ─── 4. Support in the flow of work ─────────────────────────────────────────────
function Support({ plan }) {
  const T = TOOLS.support;
  const [issueId, setIssueId] = useState(null);
  const [run, setRun] = useState(0);
  const [log, setLog] = useState([]); // results of issues handled this session
  const issue = T.issues.find((i) => i.id === issueId);
  const total = issue ? issue.checks.length : 0;
  const shown = useReveal(total, run);
  const done = !!issue && shown >= total;
  useEffect(() => { if (done) setLog((l) => [...l, issue.result]); }, [done]);

  const ask = (id) => { setIssueId(id); setRun(run + 1); };
  const resolved = log.filter((r) => r === "resolved").length;

  return (
    <Frame plan={plan} capId="support" outcome={11}
      title="A BCGer reports a problem in chat and is back at work without opening a ticket"
      does="Says what is wrong, in the chat they already work in."
      returns="Checks run for them, a fix where one exists, and a handoff that carries the context."
      moves="Time back to task, and problems resolved without a ticket."
      tiles={<>
        <Tile label="Time back to task" value={done ? issue.minutes + " min" : T.baseline.backMin + " min"} from={`Today ${T.baseline.backMin} min`} good={done} />
        <Tile label="Resolved without a ticket" value={log.length ? `${resolved} of ${log.length}` : "—"} note="This session" good={resolved > 0} />
        <Tile label="Handed off with context" value={log.length - resolved} note="No need to explain twice" good={log.length - resolved > 0} />
      </>}>
      <p className="incident"><Label>Sample incident</Label> {T.incident.replace("Sample incident: ", "")}</p>
      <div className="fl">Pick a problem to report</div>
      <div className="row">
        {T.issues.map((i) => <button key={i.id} className="chip" aria-pressed={issueId === i.id} onClick={() => ask(i.id)}>{i.label}</button>)}
      </div>

      {issue && (
        <div className="chat" aria-live="polite">
          <div className="bubble me">{issue.say}</div>
          <ul className="steps-run">
            {issue.checks.map((c, i) => <li key={c} className={i < shown ? "ok" : "pending"}><span className="lamp" aria-hidden="true" />{c}</li>)}
          </ul>
          {done && (
            <div className="bubble">
              <span className={"tag " + (issue.result === "resolved" ? "src" : "")}>{issue.result === "resolved" ? "Resolved in chat" : "Handed off with context"}</span>
              <p>{issue.reply}</p>
            </div>
          )}
        </div>
      )}
    </Frame>
  );
}

export default function Tools({ plan, tool, setTool, go }) {
  return (
    <div className="view">
      <section className="head">
        <p className="eyebrow">Working tools</p>
        <h2>Four tools show what changes for a BCGer, and which measure moves</h2>
        <p className="sub">Each one is usable here. Do the action, read what comes back, and watch the measure on the right. Every agent, room, case and incident is invented.</p>
        <div className="subtabs" role="tablist" aria-label="Tools">
          {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tool === t.id} className="subtab" onClick={() => setTool(t.id)}>{t.label}</button>)}
        </div>
      </section>
      {tool === "finder" && <Finder plan={plan} />}
      {tool === "rooms" && <Rooms plan={plan} />}
      {tool === "handoff" && <Handoff plan={plan} />}
      {tool === "support" && <Support plan={plan} />}
      <section className="row">
        <button className="btn" onClick={() => go("waves")}>See these investments in the wave planner <Arrow /></button>
      </section>
    </div>
  );
}
