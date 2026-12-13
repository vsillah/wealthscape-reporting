import React, { useEffect, useMemo, useState } from "react";
import { TOOLS, SERVED_BAR, INTEROPERABILITY } from "../data.js";
import { cap, byN, ratio, NONE, pct } from "../model.js";
import { BrandMark, JoontaBrand, Label, Check, AreaChip, WsHead, Status, Icon, Info, More } from "../ui.jsx";
import { FeedRow } from "./FeedRow.jsx";
import { VIEW_LABEL } from "../evidence.js";
import { toolInit, feedFor } from "../journey.js";

// Tool state lives in the day record for the active group, so it survives navigation
// and the hub can read what happened. The group’s journey supplies the starting task.
function useTool(ctx, tool) {
  const hit = ctx.status.steps.find((x) => x.view === tool && x.preset);
  const init = toolInit(tool, hit ? hit.preset : {});
  const s = ctx.day.tools[tool] || init;
  const set = (patch) => ctx.patchDay((d) => {
    const cur = d.tools[tool] || init;
    return { ...d, tools: { ...d.tools, [tool]: { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) } } };
  });
  return [s, set];
}

function Tile({ label, value, from, good, note }) {
  return (
    <div className={"tile" + (good ? " good" : "")}>
      <div className="tl"><Icon k={good ? "done" : "open"} size={12} />{label}</div>
      <div className="tv num">{value}</div>
      {from && <div className="tf num">{from}</div>}
      {note && <div className="tf">{note}</div>}
    </div>
  );
}

const TABS = ["finder", "rooms", "handoff", "support", "interop"];
const EVIDENCE = { finder: ["C-08", "C-17", "C-22"], rooms: ["C-03", "C-15", "C-22"], handoff: ["C-16", "C-22"], support: ["C-05", "C-14", "C-22"], interop: ["C-23"] };

function VendorMark({ vendor, size = 28 }) {
  return <BrandMark src={vendor.brandIcon} label={vendor.brandLabel} fallback={vendor.name.charAt(0)} tone={vendor.tone} size={size} className="interop-brand-mark" />;
}

// Keep the fixture copy as plain data while rendering its product name with the
// same theme-aware asset used by the shell.
function BrandedCopy({ children }) {
  return <span>{children.split("Joonta").flatMap((part, index) =>
    index ? [<JoontaBrand key={index} treatment="lockup" className="meethub-brand-inline" />, part] : [part]
  )}</span>;
}

// Reveals items one at a time, so a check reads as work being done.
function useReveal(total, runKey, instant) {
  const [st, setSt] = useState({ key: 0, n: 0 });
  useEffect(() => {
    if (!runKey || instant) return undefined;
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setSt({ key: runKey, n: total }); return undefined; }
    setSt({ key: runKey, n: 0 });
    const t = setInterval(() => setSt((s) => (s.key !== runKey || s.n >= total ? s : { key: runKey, n: s.n + 1 })), 320);
    return () => clearInterval(t);
  }, [runKey, total]);
  if (instant) return total; // this run already finished, so do not replay it
  return st.key === runKey ? st.n : 0; // only the current run counts
}

// Shared frame: what the BCGer does, what the system returns, which measure moves.
function Frame({ id, title, does, returns, moves, capId, outcome, ctx, tiles, children }) {
  const { plan } = ctx;
  const c = cap(capId);
  const o = byN(outcome);
  const on = plan.enabled.has(capId);
  const feed = feedFor(id);
  return (
    <section className="tool">
      <h2 className="tool-title">{title}</h2>
      <div className="tiles" aria-live="polite">{tiles}</div>
      <FeedRow f={feed} />
      <More summary="How this tool works">
        <dl className="strip">
          <div><dt>{id === "rooms" || id === "handoff" ? "You do" : "The BCGer does"}</dt><dd>{does}</dd></div>
          <div><dt>The system returns</dt><dd>{returns}</dd></div>
          <div><dt>The measure that moves</dt><dd>{moves}</dd></div>
        </dl>
      </More>
      <div className="card stage">{children}</div>
      <div className="invest">
        <div className="row"><span className="cap-l">Investment</span><b>{c.name}</b> <AreaChip area={c.area} />
          <span className="num inv-m" title={`Needs met on outcome ${o.n}: today, then with this investment. The bar is ${pct(SERVED_BAR)}.`}>Outcome {o.n}: {pct(ratio(o, NONE))} <span aria-hidden="true">→</span><span className="sr"> to </span> <b>{pct(ratio(o, new Set([capId])))}</b></span>
          <Info label="Investment behind this tool">{c.body} Serves outcome {o.n}: {o.text}. Needs met today {pct(ratio(o, NONE))}, with this in place {pct(ratio(o, new Set([capId])))}. The bar is {pct(SERVED_BAR)}.</Info></div>
        <div className="row">
          <button className="btn small" onClick={() => ctx.seeEvidence(EVIDENCE[id])}>Evidence</button>
          <button className={"btn small" + (on ? " done" : " primary")} aria-pressed={on} onClick={() => plan.toggle(capId)}>{on ? <><Check /> In the plan</> : "Add to the plan"}</button>
        </div>
      </div>
    </section>
  );
}

// ─── 1. Trusted tool finder with a reuse-before-build check ─────────────────────
function Finder({ ctx }) {
  const T = TOOLS.finder;
  const [s, set] = useTool(ctx, "finder");
  const { q, reused, built, avoided, checking, msg } = s;

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return T.agents
      .filter((a) => words.every((w) => (a.tags + " " + a.name + " " + a.does).toLowerCase().includes(w)))
      .sort((a, b) => (b.reviewed - a.reviewed) || (b.runs - a.runs));
  }, [q]);
  const trusted = results.filter((a) => a.reviewed);
  const search = (v) => set({ q: v, checking: false, msg: "" });
  const use = (a, viaCheck) => set((p) => ({
    reused: p.reused + 1, avoided: p.avoided + (viaCheck ? 1 : 0), checking: false, last: a.name,
    msg: `Opened ${a.name}. Counted as reuse${viaCheck ? ", and one duplicate build avoided" : ""}.`,
  }));
  const buildAnyway = () => set((p) => ({ built: p.built + 1, checking: false, last: "", msg: "New build started. It is logged as new, with the similar tools it was shown." }));
  const total = reused + built;

  return (
    <Frame ctx={ctx} id="finder" capId="finder" outcome={1}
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

      {!checking && <button className="btn small" style={{ marginTop: 12 }} onClick={() => set({ checking: true, msg: "" })}>Build a new tool for this</button>}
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

function Rooms({ ctx }) {
  const T = TOOLS.rooms;
  const [s, set] = useTool(ctx, "rooms");
  const { roomId, run, action, found } = s; // action: null | "moved" | "tech"
  const room = T.list.find((r) => r.id === roomId);
  const checks = Object.entries(room.checks);
  const ran = run > 0 && s.runRoom === roomId;    // a check has been started for this room
  const shown = useReveal(checks.length, ran ? run : 0, s.doneRun === run);
  const finished = ran && shown >= checks.length;
  const failed = finished && !!room.error;      // the check itself returned nothing
  const done = finished && !room.error;
  const faulty = checks.some(([, st]) => st !== "ok");
  const ready = done && (!faulty || action === "moved");

  const pick = (id) => set({ roomId: id, result: null, action: null }); // `run` only ever counts up
  // Record each finished run once, and count a fault found ahead of time.
  useEffect(() => {
    if (finished && s.doneRun !== run) set((p) => ({ doneRun: p.run, result: room.error ? "error" : faulty ? "fault" : "ready", found: p.found + (!room.error && faulty ? 1 : 0) }));
  }, [finished]);

  const delay = !done ? "Unknown" : ready ? "0 min" : action === "tech" ? "0 min if fixed in time" : T.baseline.delayMin + " min";
  return (
    <Frame ctx={ctx} id="rooms" capId="rooms" outcome={9}
      title="A convener checks the room an hour ahead and moves the session before the client arrives"
      does="Picks the room for a client session and runs a readiness check."
      returns="The state of display, camera, microphone, network and the remote view, with a fix."
      moves="Meeting start delay, and whether remote participants can take part."
      tiles={<>
        <Tile label="Projected start delay" value={delay} from={`Unchecked rooms today ${T.baseline.delayMin} min`} good={ready} />
        <Tile label="Remote participants can hear and see" value={!done ? "Unknown" : ready ? "Yes" : "No"} good={ready} />
        <Tile label="Faults found before the meeting" value={found} note="This session" good={found > 0} />
      </>}>
      <div className="fl">Room for the client session</div>
      <div className="room-grid" aria-label="Available conference rooms">
        {T.list.map((r) => <button key={r.id} className="room-card" aria-pressed={roomId === r.id} onClick={() => pick(r.id)}>
          <img src={r.image} alt={`${r.name} conference room`} />
          <span className="room-card-body"><b>{r.name}</b><span className="room-card-meta"><Icon k="seats" size={12} />{r.seats} seats</span><span className="room-tags">{r.setup.map((item) => <span key={item}>{item}</span>)}</span></span>
        </button>)}
      </div>
      <div className="room-detail">
        <img src={room.image} alt="" />
        <div><span className="cap-l"><Icon k="screen" size={12} />Selected room setup</span><h3>{room.name}</h3><p>{room.seats} seats · {room.setup.join(" · ")}</p><small>Image is a synthetic room illustration. Live builds would use the approved room catalog and current equipment metadata.</small></div>
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={() => set((p) => ({ action: null, result: null, run: p.run + 1, runRoom: p.roomId }))}>{ran ? "Run the check again" : "Run readiness check"}</button>
        {ran && !finished && <span className="cap" role="status" style={{ margin: 0 }}>Checking {room.name}…</span>}
      </div>

      {ran && (
        <ul className="checks">
          {checks.map(([name, s], i) => (
            <li key={name} className={i < shown ? (room.error ? "pending" : s) : "pending"}>
              <span className="lamp" aria-hidden="true" />
              <span>{name}</span>
              <span className="st">{i < shown ? (room.error ? "No data" : STATE_LABEL[s]) : "Checking"}</span>
            </li>
          ))}
        </ul>
      )}

      {failed && (
        <div className="callout bad" role="alert">
          <b>The check for {room.name} returned no data.</b>
          <p>Sample error state: this room has no readiness feed. A live version would show the last successful check and when it ran.</p>
          <div className="row">
            <button className="btn small primary" onClick={() => set((p) => ({ result: null, run: p.run + 1, runRoom: p.roomId }))}>Try again</button>
            <button className="btn small" onClick={() => pick("bos")}>Pick Boston 12A instead</button>
          </div>
        </div>
      )}
      {done && !faulty && <p className="status" role="status"><Check /> {room.name} is ready. Nothing to do.</p>}
      {done && faulty && !action && (
        <div className="callout warn" role="status">
          <b>{room.name} is not ready.</b>
          <p>{room.note}</p>
          <div className="row">
            <button className="btn small primary" onClick={() => set({ action: "moved" })}>Move session to {room.alt}</button>
            <button className="btn small" onClick={() => set({ action: "tech" })}>Send a technician</button>
          </div>
        </div>
      )}
      {action === "moved" && <p className="status" role="status"><Check /> Session moved to {room.alt}, which passed every check. The invite is updated and the fault is logged with the check results.</p>}
      {action === "tech" && <p className="status" role="status"><Check /> A technician has the fault and the check results. {room.alt} is held as a backup until the fix is confirmed.</p>}
    </Frame>
  );
}

// ─── 3. Case-context handoff ────────────────────────────────────────────────────
function Handoff({ ctx }) {
  const T = TOOLS.handoff;
  const [s, set] = useTool(ctx, "handoff");
  const { role, made, done } = s;
  const tasks = T.tasks[role];
  const flip = (t) => set((p) => ({ done: p.done.includes(t) ? p.done.filter((x) => x !== t) : [...p.done, t] }));
  const pick = (r) => set({ role: r, done: [] });
  const confirmed = tasks.filter((t) => done.includes(t)).length;

  return (
    <Frame ctx={ctx} id="handoff" capId="handoff" outcome={3}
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
        <button className="btn primary" onClick={() => set({ made: true })}>{made ? "Briefing ready" : "Generate my briefing"}</button>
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
              <li key={t}><label htmlFor={"task-" + i}><input id={"task-" + i} type="checkbox" checked={done.includes(t)} onChange={() => flip(t)} /> <span>{t}</span></label></li>
            ))}</ul></div>
          {confirmed === tasks.length && <p className="status" role="status"><Check /> First tasks confirmed. The project leader can see you are up to speed.</p>}
        </div>
      )}
    </Frame>
  );
}

// ─── 4. Support in the flow of work ─────────────────────────────────────────────
function Support({ ctx }) {
  const T = TOOLS.support;
  const [s, set] = useTool(ctx, "support");
  const { issueId, run, log } = s; // log: results of issues handled this session
  const issue = T.issues.find((i) => i.id === issueId);
  const total = issue && run ? issue.checks.length : 0;
  const shown = useReveal(total, run, s.doneRun === run);
  const done = !!issue && run > 0 && shown >= total;
  useEffect(() => { if (done && s.doneRun !== run) set((p) => ({ doneRun: p.run, log: [...p.log, issue.result] })); }, [done]);

  const ask = (id) => set((p) => ({ issueId: id, run: p.run + 1 }));
  const resolved = log.filter((r) => r === "resolved").length;

  return (
    <Frame ctx={ctx} id="support" capId="support" outcome={11}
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
        {T.issues.map((i) => <button key={i.id} className="chip" aria-pressed={issueId === i.id && run > 0} data-today={issueId === i.id || undefined} onClick={() => ask(i.id)}>{i.label}</button>)}
      </div>

      {issue && run === 0 && <p className="muted pad">Today’s issue for this group is selected. Choose it to report it.</p>}
      {issue && run > 0 && (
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

function Interop({ ctx }) {
  const [vendorId, setVendorId] = useState(INTEROPERABILITY.vendors[0].id);
  const [stepId, setStepId] = useState(INTEROPERABILITY.steps[0].id);
  const vendor = INTEROPERABILITY.vendors.find((v) => v.id === vendorId) || INTEROPERABILITY.vendors[0];
  const step = INTEROPERABILITY.steps.find((s) => s.id === stepId) || INTEROPERABILITY.steps[0];

  return (
    <div className="ws">
      <section className="callout interop-banner">
        <div className="row"><Icon k="sourced" size={16} /><b>Interoperability proof, not live activation</b><Info label="What this means"><BrandedCopy>This surface maps the data that would move between Joonta and each vendor. It uses synthetic records only: no OAuth tokens, provider writes, meeting recordings, or customer data are connected.</BrandedCopy></Info></div>
        <p><BrandedCopy>Calendar, meeting, and transcription systems can remain the client’s preferred tools while Joonta carries a normalized meeting record forward.</BrandedCopy></p>
        <div className="row"><Label>Fixture only</Label><Label kind="sample">No live accounts</Label><button className="btn small" onClick={() => ctx.seeEvidence(EVIDENCE.interop)}>Evidence boundary</button></div>
      </section>

      <div className="interop-grid">
        <section className="card">
          <div className="section-head"><div><p className="cap-l">Vendor adapters</p><h2>Keep the client’s tools in place</h2></div><Info label="Adapter model"><BrandedCopy>A provider adapter translates events into a stable Joonta meeting record. The client chooses which account, scopes, retention policy, and admin approvals apply.</BrandedCopy></Info></div>
          <div className="interop-vendors" role="list" aria-label="Interoperability vendors">
            {INTEROPERABILITY.vendors.map((v) => (
              <button key={v.id} className={"interop-vendor" + (v.id === vendor.id ? " selected" : "")} onClick={() => setVendorId(v.id)} aria-pressed={v.id === vendor.id}>
                <span className="interop-vendor-icon"><VendorMark vendor={v} /></span>
                <span className="interop-vendor-main"><b>{v.name}</b><small>{v.kind} · {v.direction}</small></span>
                <Status kind={v.tone}>{v.status}</Status>
              </button>
            ))}
          </div>
          <div className="interop-vendor-detail" aria-live="polite">
            <div className="row"><VendorMark vendor={vendor} size={30} /><b>{vendor.name}</b><Status kind={vendor.tone}>{vendor.status}</Status></div>
            <dl className="strip compact">
              <div><dt>Collected</dt><dd>{vendor.artifacts.join(" · ")}</dd></div>
              <div><dt>Sent to</dt><dd><BrandedCopy>{vendor.destination}</BrandedCopy></dd></div>
              <div><dt>Access boundary</dt><dd>{vendor.auth}</dd></div>
            </dl>
            <More summary="Show implementation proof">
              <p><BrandedCopy>{vendor.proof}</BrandedCopy></p>
              {(vendor.sourceLinks || [{ label: "Open official implementation notes", url: vendor.sourceUrl }]).map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} <span aria-hidden="true">↗</span></a>)}
            </More>
          </div>
        </section>

        <section className="card">
          <div className="section-head"><div><p className="cap-l">End-to-end handoff</p><h2>From invite to next action</h2></div><Info label="Why this chain matters">The value is the transition between tools: a meeting event becomes a source-linked artifact, then an action that can update the case plan or schedule the next conversation.</Info></div>
          <ol className="interop-chain" aria-label="Interoperability flow">
            {INTEROPERABILITY.steps.map((s, i) => (
              <li key={s.id} className={s.id === step.id ? "selected" : ""}>
                <button onClick={() => setStepId(s.id)} aria-pressed={s.id === step.id}>
                  <span className="interop-step-no num">{i + 1}</span><span className="interop-step-icon"><Icon k={s.icon} size={15} /></span><b>{s.label}</b><small><BrandedCopy>{s.provider}</BrandedCopy></small>
                </button>
              </li>
            ))}
          </ol>
          <div className="interop-inspector" aria-live="polite">
            <div className="row"><span className="interop-step-no num">{INTEROPERABILITY.steps.findIndex((s) => s.id === step.id) + 1}</span><b>{step.label}</b><span className="muted">{step.next}</span></div>
            <dl className="strip compact">
              <div><dt>Input</dt><dd>{step.input}</dd></div>
              <div><dt>Provider role</dt><dd><BrandedCopy>{step.provider}</BrandedCopy></dd></div>
              <div><dt>Output</dt><dd>{step.output}</dd></div>
            </dl>
            <div className="row"><button className="btn small primary" onClick={() => ctx.go(step.view)}>{step.action} <span aria-hidden="true">→</span></button><span className="muted">Fixture route only; no live call runs.</span></div>
          </div>
        </section>
      </div>

      <section className="card interop-proof">
        <div className="section-head"><div><p className="cap-l">Proof checklist</p><h2>What a client review would verify</h2></div><Info label="Evidence standard">A proof is a visible contract: source event, normalized record, destination, authorization boundary, and recovery path.</Info></div>
        <div className="interop-checks">
          {INTEROPERABILITY.checks.map((c) => <div className="interop-check" key={c.label}><span className="check-mark"><Icon k={c.icon} size={14} /></span><div><b>{c.label}</b><p><BrandedCopy>{c.body}</BrandedCopy></p></div><Status kind={c.tone}>{c.status}</Status></div>)}
        </div>
        <More summary="Read the client handoff boundary">
          <p><BrandedCopy>{INTEROPERABILITY.boundary}</BrandedCopy></p>
          <div className="row"><Label>Fixture-backed</Label><Label kind="estimate">Client authorization required</Label><button className="btn small" onClick={() => ctx.go("today")}>Return to Today <span aria-hidden="true">→</span></button></div>
        </More>
      </section>
    </div>
  );
}

export default function Tools({ ctx, tool }) {
  return (
    <div className="ws">
      <WsHead crumb="Act / Tools" title={VIEW_LABEL[tool]} desc="Act, read the result, watch the measure.">
        {tool === "interop" ? <Status kind="info">Synthetic proof</Status> : <Label>Sample data</Label>}
      </WsHead>
      <div className="wtabs" role="tablist" aria-label="Tools">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tool === t} onClick={() => ctx.go(t)}>{VIEW_LABEL[t]}</button>)}
      </div>
      {tool === "finder" && <Finder key={ctx.group} ctx={ctx} />}
      {tool === "rooms" && <Rooms key={ctx.group} ctx={ctx} />}
      {tool === "handoff" && <Handoff key={ctx.group} ctx={ctx} />}
      {tool === "support" && <Support key={ctx.group} ctx={ctx} />}
      {tool === "interop" && <Interop key={ctx.group} ctx={ctx} />}
    </div>
  );
}
