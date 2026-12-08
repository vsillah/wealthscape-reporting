import React from "react";
import { GROUPS, SERVED_BAR, INTEGRATIONS, RELATIONSHIP_CONTEXT, TEAM_LEAD_SIGNALS } from "../data.js";
import { CLAIMS, QUESTIONS, VIEW_LABEL } from "../evidence.js";
import { dayStatus, FEEDS, WHEN_TEXT } from "../journey.js";
import { byN, cap, needsMet, waveOrder, sequenceFor, NONE, pct } from "../model.js";
import { WsHead, Status, Label, Arrow, Id, Meter, Icon, Info, Sig, Mins, More, Conf, ProviderMark, PersonPortrait } from "../ui.jsx";

const STATE = { done: "Done", next: "Next", open: "Open", off: "Not on path", waiting: "Waiting" };
const verb = (s) => (s.view === "today" ? "Close out" : s.done ? "Reopen" : "Open");

// Everything a step's short label leaves out.
const stepDetail = (s) => (
  <>
    <span>{s.task}.</span>
    {s.friction && <span>Friction: {s.friction}.</span>}
    {s.lost ? <span>{s.measure}: {s.lost} min today, {s.after} min after (sample).</span> : null}
    <span>Opens {VIEW_LABEL[s.view]}. Completes when {WHEN_TEXT[s.when]}.</span>
  </>
);

function TeamLeadPlanning({ ctx }) {
  const { go } = ctx;
  const s = TEAM_LEAD_SIGNALS;
  return (
    <section className="card lead-planning" aria-label="Team lead planning">
      <div className="sec-head">
        <h2><Icon k="track" size={15} />Team lead planning <Info label="Team lead planning">A synthetic planning view for balancing associate capacity against client delivery and case flow. It is a sample operating model, not BCG staffing, billing or performance data.</Info></h2>
        <div className="row"><Label>Sample data</Label><span className="muted">{s.period}</span></div>
      </div>
      <div className="lead-intro">
        <div><span className="cap-l">Decision lens</span><b>Put the next client commitment in the hands of the team with room to carry it.</b></div>
        <button className="btn small primary" onClick={() => go("caseplan")}>Open case plan <Arrow /></button>
      </div>
      <div className="lead-metrics">
        <article className="lead-metric">
          <div className="lead-metric-head"><span className="cap-l"><Icon k="scope" size={12} />Capacity <Info label="Capacity mix">Client delivery is an illustrative proxy for billable time; internal is firm investment and support time. Neither is connected to BCG timekeeping.</Info></span><Sig k="sample" tip="Synthetic associate experience signal. Not BCG telemetry." /></div>
          <div className="lead-value"><b className="num">{s.capacity.active}</b><span>active associates</span></div>
          <div className="lead-bar" role="img" aria-label={`${s.capacity.clientDelivery}% client delivery and ${s.capacity.internal}% internal time`}><i className="delivery" style={{ width: `${s.capacity.clientDelivery}%` }} /><i className="internal" style={{ width: `${s.capacity.internal}%` }} /></div>
          <div className="lead-legend"><span><i className="delivery" />Client delivery {s.capacity.clientDelivery}%</span><span><i className="internal" />Internal / firm {s.capacity.internal}%</span></div>
          <div className="lead-foot"><Status sem="priority">{s.capacity.highLoad} high load</Status><Status sem="open">{s.capacity.available} available</Status></div>
        </article>
        <article className="lead-metric">
          <div className="lead-metric-head"><span className="cap-l"><Icon k="next" size={12} />Case flow <Info label="Case flow">Lead and conversion figures are illustrative planning signals. They are not a sales forecast or CRM record.</Info></span><Sig k="sample" tip="Synthetic case-flow signal. Not BCG pipeline data." /></div>
          <div className="lead-value"><b className="num">{s.flow.openLeads}</b><span>open lead threads</span></div>
          <div className="lead-subgrid"><div><b className="num">{s.flow.converted}</b><span>converted</span></div><div><b className="num">{s.flow.conversionRate}%</b><span>conversion</span></div><div><b className="num">{s.flow.meetingsBeforeConversion}</b><span>meetings before</span></div></div>
          <div className="lead-foot muted"><Icon k="waiting" size={12} /> {s.flow.hoursBeforeConversion} hours before conversion · sample</div>
        </article>
        <article className="lead-metric">
          <div className="lead-metric-head"><span className="cap-l"><Icon k="done" size={12} />Associate success <Info label="Associate success">Workflow signals that help a team lead plan support: on-time handoffs, time to decision, handoff quality and rework. They are not individual performance scores.</Info></span><Sig k="sample" tip="Synthetic workflow signal. Not an employee evaluation." /></div>
          <div className="lead-value"><b className="num">{s.success.onTimeHandoffs}%</b><span>on-time handoffs</span></div>
          <div className="lead-subgrid"><div><b className="num">{s.success.timeToDecision}</b><span>time to decision</span></div><div><b className="num">{s.success.handoffQuality}</b><span>handoff quality</span></div><div><b className="num">{s.success.rework}%</b><span>rework</span></div></div>
          <div className="lead-foot muted"><Icon k="handoff" size={12} /> Team-level signals · sample</div>
        </article>
      </div>
      <div className="lead-actions">
        <div className="sec-head"><h3>Load-balancing opportunities</h3><span className="muted">Two sample actions</span></div>
        <div className="lead-action-list">
          {s.actions.map((action) => (
            <div className="lead-action" key={action.id}>
              <Status sem={action.status === "Priority" ? "priority" : "validate"}>{action.status}</Status>
              <div><b>{action.title}</b><small>{action.detail}</small></div>
              <button className="link" onClick={() => go(action.view)}> {action.label} <Arrow /></button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeedRow({ f, onOpen }) {
  return (
    <details className="feed">
      <summary>
        <Status>{f.mode}</Status>
        <b>{f.name}</b>
        <Conf level={f.confidence} />
        <span className="fd-next"><Icon k="next" size={12} /><span className="sr">Next step: </span>{f.nextShort}</span>
      </summary>
      <div className="feed-b">
        <p><span className="cap-l">Limitation</span>{f.limit}</p>
        <p><span className="cap-l">Next step</span>{f.next}</p>
        <p><span className="cap-l">Freshness</span><Icon k="date" size={12} /> {f.fresh}</p>
        <p><span className="cap-l">Used by</span>{f.used}</p>
        {onOpen && <button className="btn small" onClick={onOpen}>Open {VIEW_LABEL[f.view]} <Arrow /></button>}
      </div>
    </details>
  );
}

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
  const toCloseout = () => { const el = document.getElementById("closeout"); if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); } };
  const act = (s) => (s.view === "today" ? toCloseout() : openStep(s));
  const count = (st) => CLAIMS.filter((c) => c.status === st).length;
  const maxLost = Math.max(...friction.map((s) => s.lost), 1);

  return (
    <div className="ws hub">
      <WsHead crumb="Today" title={<>{g.name}: today <Info label={g.name}>{g.who}</Info></>}>
        <Label>Sample day</Label>
        <button className="btn small" disabled={!started && !closed} onClick={resetDay}>Reset day</button>
      </WsHead>

      <div className="gswitch" role="tablist" aria-label="Work pattern">
        {GROUPS.map((x) => {
          const st = x.id === group ? status : dayStatus(x.id, days[x.id]);
          return (
            <button key={x.id} role="tab" aria-selected={x.id === group} onClick={() => setGroup(x.id)}>
              <b>{x.name}</b>
              <span className="gs-pri"><Icon k="priority" size={12} /><span className="sr">Priority: </span>{st.priority}</span>
              <span className="gs-p num"><span className="pips" aria-hidden="true">{st.steps.filter((s) => s.on).map((s) => <i key={s.id} className={s.done ? "on" : ""} />)}</span>{st.closed ? "Closed" : `${st.doneCount}/${st.pathCount}`}<span className="sr"> steps done</span></span>
            </button>
          );
        })}
      </div>

      <section className="cockpit" aria-label="Now" aria-live="polite">
        <div className="ck">
          <span className="cap-l"><Icon k="scope" size={13} />Objective</span>
          <p className="ck-lead">{status.objective}</p>
          <div className="row ck-out">{status.outcomes.map((n) => <button key={n} className="oc" title={byN(n).text} aria-label={`Outcome ${n}: ${byN(n).text}`} onClick={() => { ctx.setFocus(n); go("outcomes"); }}><Id o={byN(n)} /></button>)}<span className="muted">Outcomes served</span></div>
        </div>
        <div className="ck ck-next">
          <span className="cap-l"><Icon k="next" size={13} />Next action</span>
          {next ? (
            <>
              <p className="ck-lead"><span className="stage-i"><Icon k={next.id} size={16} /></span>{next.label}: {next.short} <Info label={`${next.label}: details`}>{stepDetail(next)}</Info></p>
              <div className="row">
                <button className="btn primary" onClick={() => act(next)}>{verb(next)} {next.view === "today" ? "the day" : VIEW_LABEL[next.view]} <Arrow /></button>
                {next.lost ? <Mins from={next.lost} to={next.after} /> : null}
              </div>
            </>
          ) : (
            <>
              <p className="ck-lead"><span className="stage-i good"><Icon k="done" size={16} /></span>Day closed</p>
              <div className="row"><button className="btn" onClick={() => go("waves")}>Open Wave planner <Arrow /></button></div>
            </>
          )}
        </div>
        <div className="ck">
          <span className="cap-l"><Icon k="priority" size={13} />Active friction <Sig k="hypothesis" tip="Where the day loses time is untested, and every minute is a sample value." /></span>
          {active
            ? <><p className="ck-big num warn">{active.lost} min</p><p>{active.fshort} <Info label="Active friction">{stepDetail(active)}</Info></p></>
            : <><p className="ck-big num good">0 open</p><p>All handled</p></>}
          <p className="muted num">{lostNow} min on path{lostNow < lostBase ? ` · was ${lostBase}` : ""}</p>
        </div>
        <div className="ck">
          <span className="cap-l"><Icon k="handoff" size={13} />Ready to hand off</span>
          <p className={"ck-big num" + (ready.length ? " good" : "")}>{ready.length}</p>
          {ready.length ? <ul className="plain tight">{ready.slice(-3).map((r) => <li key={r.id}>{r.text}</li>)}</ul> : <p>Nothing yet</p>}
          <button className="link" onClick={toCloseout}>Close-out <Arrow /></button>
        </div>
      </section>

      {group === "teamleads" && <TeamLeadPlanning ctx={ctx} />}

      <section aria-label="Day spine">
        <div className="sec-head"><h2>Day spine</h2><span className="muted num">{status.doneCount}/{status.pathCount} done · {steps.filter((s) => !s.on).length} not on path</span></div>
        <ol className="spine">
          {steps.map((s) => (
            <li key={s.id} className={"sp " + s.state} aria-current={s.state === "next" ? "step" : undefined}>
              <div className="sp-top"><span className="sp-n"><Icon k={s.id} size={14} /></span><b>{s.label}</b><Info label={`${s.label}: details`}>{stepDetail(s)}</Info></div>
              <Status>{STATE[s.state]}</Status>
              <p className="sp-task">{s.done ? s.result : s.short}</p>
              <div className="sp-foot">
                {s.lost ? <Mins from={s.lost} to={s.after} done={s.done} /> : <span />}
                <button className={"btn small" + (s.state === "next" ? " primary" : "")} aria-label={`${verb(s)} ${s.view === "today" ? "the day" : VIEW_LABEL[s.view]} for ${s.label}`} onClick={() => act(s)}>{verb(s)}</button>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="hub-cols">
        <section className="card">
          <div className="sec-head"><h2>Friction sequence</h2><span className="row"><Sig k="hypothesis" tip="Frictions are untested hypotheses. No BCG employee was interviewed." /><Sig k="sample" tip="Minutes are sample values, not measurements." /><button className="link" onClick={() => ctx.seeEvidence(["C-13", "C-14", "C-15", "C-16", "C-17", "C-21"])}>Evidence <Arrow /></button></span></div>
          <ol className="fseq">
            {friction.map((s) => (
              <li key={s.id} className={s.done ? "done" : s === active ? "top" : ""}>
                <span className="fs-step"><Icon k={s.done ? "done" : s === active ? "priority" : s.id} size={13} />{s.label}</span>
                <span className="fs-text">{s.fshort} <Info label={`${s.label}: friction`}>{stepDetail(s)}</Info></span>
                <span className="fs-bar" aria-hidden="true"><i style={{ width: ((s.done ? s.after : s.lost) / maxLost) * 100 + "%" }} /></span>
                <span className="fs-min num"><b>{s.done ? s.after : s.lost} min</b>{s.done && <s>{s.lost}</s>}</span>
                <button className="btn small" aria-label={`${s.done ? "Review" : "Handle"} ${s.label}`} onClick={() => act(s)}>{s.done ? "Review" : "Handle"}</button>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <div className="sec-head"><h2>Wave implication</h2><Sig k="sample" tip="Groups, investments and needs-met figures are a sample model." /></div>
          <div className="wavebox">
            <div><span className="cap-l"><Icon k="track" size={12} />Wave</span><p className="ck-big num">{wave}<small> of {order.length}</small></p></div>
            <div><span className="cap-l"><Icon k="done" size={12} />Needs met</span><p className={"ck-big num" + (met >= SERVED_BAR ? " good" : "")}>{pct(met)}</p></div>
            <div><span className="cap-l"><Icon k="open" size={12} />To the bar</span><p className="ck-big num">{left.length}<small> {left.length === 1 ? "investment" : "investments"}</small></p></div>
          </div>
          <Meter now={met} base={base} bar={SERVED_BAR} served={met >= SERVED_BAR} />
          <ul className="capline">
            {pathCaps.map((id) => <li key={id}><Status>{plan.enabled.has(id) ? "In plan" : "Not in plan"}</Status> {cap(id).name}</li>)}
          </ul>
          <More summary="Why this position">{status.wave} The bar is {pct(SERVED_BAR)} of needs met.</More>
          <div className="row pad"><button className="btn small" onClick={() => go("waves")}>Wave planner <Arrow /></button><button className="btn small" onClick={() => go("scorecard")}>Scorecard <Arrow /></button></div>
        </section>
      </div>

      <section className="card" id="closeout" tabIndex={-1} aria-label="Close out">
        <div className="sec-head"><h2>Close out</h2><Status>{closed ? "Closed" : open.length ? "Waiting" : "Ready"}</Status></div>
        {ready.length === 0 && !closed && <div className="empty-state slim" role="status"><b>Nothing to hand off yet.</b><p>Finished steps list their result here.</p></div>}
        {ready.length > 0 && (
          <ul className="handoffs">
            {ready.map((r) => <li key={r.id}><span className="fs-step"><Icon k="handoff" size={13} />{r.label}</span><span>{r.text}</span>{r.cap && <span className="muted">{cap(r.cap).name}</span>}</li>)}
          </ul>
        )}
        {!closed && open.length > 0 && (
          <p className="blocked"><Status>Waiting</Status><span>{open.length} open: {open.map((s) => s.label).join(", ")}. <b>Next:</b> {open[0].label}, {open[0].short.charAt(0).toLowerCase() + open[0].short.slice(1)}.</span>
            <button className="btn small" onClick={() => openStep(open[0])}>Open {VIEW_LABEL[open[0].view]}</button></p>
        )}
        {!closed && <div className="row pad"><button className="btn primary" disabled={open.length > 0} onClick={() => patchDay((d) => ({ ...d, closed: true }))}>Close out the day</button><span className="muted">{steps[7].short}</span></div>}
        {closed && (
          <div className="closed" role="status">
            <p className="status"><Icon k="done" size={15} /> Day closed. {lostBase - lostNow} of {lostBase} sample minutes returned, {ready.length} result{ready.length === 1 ? "" : "s"} handed off.</p>
            <div className="row pad">
              <button className="btn small primary" disabled={toAdd.length === 0} onClick={() => plan.setEnabled(new Set([...plan.enabled, ...toAdd]))}>
                {toAdd.length ? `Add today’s ${toAdd.length} investment${toAdd.length === 1 ? "" : "s"} to the plan` : "Today’s investments are in the plan"}</button>
              <button className="btn small" onClick={() => go("waves")}>Wave planner <Arrow /></button>
              <button className="btn small" onClick={() => patchDay((d) => ({ ...d, closed: false }))}>Reopen the day</button>
            </div>
          </div>
        )}
      </section>

      <section className="card relationship" aria-label="Client relationship">
        <div className="sec-head">
          <h2>Client relationship <Info label="Client relationship">An illustrative thread connecting messages, meetings, decisions, and the next client report. The fixture contains no real client records.</Info></h2>
          <Status sem={RELATIONSHIP_CONTEXT.status}>{RELATIONSHIP_CONTEXT.statusLabel}</Status>
        </div>
        <div className="relationship-grid">
          <div className="relationship-thread">
            <div className="relationship-profile">
              <div className="client-profile"><span className="client-mark">{RELATIONSHIP_CONTEXT.accountMark}</span><div><b>{RELATIONSHIP_CONTEXT.account}</b><small>{RELATIONSHIP_CONTEXT.accountDetail}</small></div></div>
              <div className="facilitator-profile"><PersonPortrait name={RELATIONSHIP_CONTEXT.facilitator.name} src={RELATIONSHIP_CONTEXT.facilitator.portrait} size="md" /><div><span className="cap-l"><Icon k="facilitator" size={12} />Facilitator</span><b>{RELATIONSHIP_CONTEXT.facilitator.name}</b><small>{RELATIONSHIP_CONTEXT.facilitator.role}</small></div></div>
            </div>
            <div className="relationship-row">
              <span className="cap-l"><Icon k="date" size={12} />Last contact</span>
              <div><b>{RELATIONSHIP_CONTEXT.lastContact.date} · {RELATIONSHIP_CONTEXT.lastContact.channel}</b><small>{RELATIONSHIP_CONTEXT.lastContact.detail} · {RELATIONSHIP_CONTEXT.lastContact.source}</small></div>
              <button className="link" onClick={() => go(RELATIONSHIP_CONTEXT.lastContact.view, { back: "today" })}>Open takeaways <Arrow /></button>
            </div>
            <div className="relationship-row">
              <span className="cap-l"><Icon k="handoff" size={12} />Takeaways</span>
              <ul className="relationship-list">{RELATIONSHIP_CONTEXT.takeaways.map((x) => <li key={x}>{x}</li>)}</ul>
              <button className="link" onClick={() => go("sources", { back: "today" })}>View source trail <Arrow /></button>
            </div>
          </div>
          <div className="relationship-next">
            <div className="relationship-row">
              <span className="cap-l"><Icon k="rooms" size={12} />Next meeting</span>
              <div><b>{RELATIONSHIP_CONTEXT.nextMeeting.date} · {RELATIONSHIP_CONTEXT.nextMeeting.title}</b><small>{RELATIONSHIP_CONTEXT.nextMeeting.detail}</small></div>
              <Status sem="validate">{RELATIONSHIP_CONTEXT.nextMeeting.readiness}</Status>
              <button className="btn small" onClick={() => go(RELATIONSHIP_CONTEXT.nextMeeting.view, { back: "today" })}>Check readiness <Arrow /></button>
            </div>
            <div className="relationship-row handoff-chain-wrap">
              <span className="cap-l"><Icon k="next" size={12} />Report handoff</span>
              <div className="handoff-chain" aria-label="Meeting to report handoff"><b>Meeting</b><Arrow /><b>Decisions</b><Arrow /><b>Follow-up</b><Arrow /><b>Client report</b></div>
              <small>{RELATIONSHIP_CONTEXT.handoff.detail} · {RELATIONSHIP_CONTEXT.handoff.report}</small>
              <button className="link" onClick={() => go(RELATIONSHIP_CONTEXT.handoff.view, { back: "today" })}>Open decision brief <Arrow /></button>
            </div>
          </div>
        </div>
        <div className="meeting-dossier" aria-label="Meeting transcript and context">
          <div className="meeting-dossier-head"><div><span className="cap-l"><Icon k="transcript" size={12} />Meeting record</span><h3>{RELATIONSHIP_CONTEXT.meeting.title}</h3></div><Label>Sample transcript</Label></div>
          <div className="meeting-dossier-grid">
            <div className="transcript-preview">
              <div className="transcript-meta"><b>{RELATIONSHIP_CONTEXT.meeting.transcript}</b><span className="muted num">{RELATIONSHIP_CONTEXT.meeting.duration} · {RELATIONSHIP_CONTEXT.meeting.participants}</span></div>
              <p>“{RELATIONSHIP_CONTEXT.meeting.excerpt}”</p>
              <div className="row"><span className="muted"><Icon k="sample" size={12} /> {RELATIONSHIP_CONTEXT.meeting.source}</span><button className="link" onClick={() => go(RELATIONSHIP_CONTEXT.lastContact.view, { back: "today" })}>Open transcript <Arrow /></button></div>
            </div>
            <div className="meeting-facts">
              <div><span className="cap-l"><Icon k="date" size={12} />Recorded</span><b>{RELATIONSHIP_CONTEXT.meeting.date}</b></div>
              <div><span className="cap-l"><Icon k="handoff" size={12} />Captured</span><b>{RELATIONSHIP_CONTEXT.meeting.decisions}</b></div>
              <div><span className="cap-l"><Icon k="do" size={12} />Next use</span><b>Decision brief and Thursday follow-up</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="card integrations" aria-label="Tool connections">
        <div className="sec-head">
          <h2>Tool connections <Info label="Tool connections">A compact map of where a live workspace would collect data and where it would use it. The rows below are illustrative fixtures, not active integrations.</Info></h2>
          <span className="muted num">{INTEGRATIONS.length} paths mapped</span>
        </div>
        <div className="integration-grid">
          {INTEGRATIONS.map((x) => (
            <details className="integration" key={x.id}>
              <summary>
                <span className={"integration-icon " + (x.status === "sample" ? "sample" : "")}><Icon k={x.icon} size={15} /></span>
                <span className="integration-title"><b>{x.name}</b><small>{x.role}</small>{x.provider && <span className="provider-mini" aria-label={`${x.provider.name} provider`}><ProviderMark mark={x.provider.mark} tone={x.provider.tone} label={x.provider.brandLabel || x.provider.name} brandIcon={x.provider.brandIcon} size={20} /></span>}{x.providers && <span className="provider-mini" aria-label="Available calendar providers">{x.providers.map((provider) => <ProviderMark key={provider.id} mark={provider.mark} tone={provider.tone} label={provider.name} brandIcon={provider.brandIcon} size={20} />)}</span>}</span>
                <Status sem={x.status}>{x.statusLabel}</Status>
              </summary>
              <div className="integration-body">
                <div className="integration-flow">
                  <div><span className="cap-l"><Icon k="find" size={12} />Collects</span><b>{x.collects}</b></div>
                  <Arrow />
                  <div><span className="cap-l"><Icon k="scope" size={12} />Appears in</span><b>{x.lands}</b></div>
                </div>
                {x.providers && <div className="provider-grid" aria-label="Calendar providers">
                  {x.providers.map((provider) => <div className="provider" key={provider.id}><ProviderMark mark={provider.mark} tone={provider.tone} label={provider.name} brandIcon={provider.brandIcon} /><div><b>{provider.name}</b><small>Illustrative connector</small></div><Status sem="sample">Sample</Status></div>)}
                </div>}
                <div className="integration-meta">
                  <p><span className="cap-l"><Icon k="blocked" size={12} />Access</span>{x.access}</p>
                  <p><span className="cap-l"><Icon k="waiting" size={12} />Refresh</span>{x.refresh}</p>
                </div>
                <div className="integration-foot">
                  <span className="muted"><Icon k={x.status === "sample" ? "sample" : "off"} size={12} /> {x.next}</span>
                  <button className="link" onClick={() => go(x.view, { back: "today" })}>Open destination <Arrow /></button>
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="sec-head">
          <h2>Data and evidence health <Info label="Data and evidence health">Shared by every group. Nothing here reads a BCG system. Each row says what the prototype uses in its place, how far to trust it, and the next step.</Info></h2>
          <div className="row"><Status sem="sourced">{count("Sourced")} sourced</Status><Status sem="validate">{count("Needs validation")} to validate</Status><Status sem="sample">{count("Sample")} sample</Status><Status sem="blocked">{QUESTIONS.length} blocked</Status></div>
        </div>
        <div className="feeds">
          {FEEDS.map((f) => <FeedRow key={f.id} f={f} onOpen={() => (f.claims ? ctx.seeEvidence(f.claims) : go(f.view, { back: "today" }))} />)}
        </div>
      </section>
    </div>
  );
}
