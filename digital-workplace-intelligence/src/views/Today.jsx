import React from "react";
import { RELATIONSHIP_CONTEXT, TEAM_LEAD_CASE_PLAN } from "../data.js";
import { VIEW_LABEL } from "../evidence.js";
import { WHEN_TEXT } from "../journey.js";
import { todayWorkspaceState } from "../todayWorkspaceModel.js";
import TodayLifecycle from "../TodayLifecycle.jsx";
import { WsHead, Status, Label, Arrow, Icon, Info, PersonPortrait, CalendarDate } from "../ui.jsx";

const STATE = { done: "Done", next: "Next", open: "Upcoming", off: "Available", waiting: "Waiting" };
const verb = (s) => (s.view === "today" ? "Close out" : s.done ? "Reopen" : "Open");
const destination = (s) => s.view === "today" ? "the day" : s.view === "workday" ? "day plan" : VIEW_LABEL[s.view];

function TeamCheckIn({ go }) {
  const { case: currentCase, calendar } = TEAM_LEAD_CASE_PLAN;
  const nextMeeting = calendar.flatMap((day) => day.meetings).find((meeting) => meeting.type === "Client");
  return (
    <section className="card today-case" aria-label="Team check-in">
      <div className="sec-head"><h2><Icon k="plan" size={15} />Team check-in</h2><Status>{currentCase.stage}</Status></div>
      <div className="today-case-body">
        <div><span className="cap-l">Current case</span><b>{currentCase.name}</b><small>{currentCase.detail}</small></div>
        <div><span className="cap-l">Next client meeting</span><b>{nextMeeting.title}</b><small>{currentCase.next} · {nextMeeting.duration}</small></div>
        <button className="btn small" onClick={() => go("caseplan", { back: "today" })}>Open case plan <Arrow /></button>
      </div>
    </section>
  );
}

export default function Today({ ctx }) {
  const { go, openStep, patchDay, resetDay } = ctx;
  const day = todayWorkspaceState(ctx.status, ctx.day);
  const { steps, next, open, handoffs, closed } = day;
  const toCloseout = () => {
    const el = document.getElementById("closeout");
    if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); }
  };
  const toReport = () => {
    const el = document.getElementById("report-handoff");
    if (el) { el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); }
  };
  const act = (s) => s.view === "today" ? toCloseout() : openStep(s);

  return (
    <div className="ws hub">
      <WsHead crumb={<span className="today-date-crumb"><CalendarDate /><span>Today</span></span>} title={<>{day.group.name}: today <Info label={day.group.name}>{day.group.who}</Info></>} desc="Your workday. Connected. Follow the sample case from the next meeting through decisions, a report handoff, and the next action.">
        <Label>Sample day</Label>
        <button className="btn small" disabled={!day.started && !closed} onClick={resetDay}>Reset day</button>
      </WsHead>

      <section className="cockpit" aria-label="Today at a glance" aria-live="polite">
        <div className="ck"><span className="cap-l"><Icon k="scope" size={13} />Today’s focus</span><p className="ck-lead">{day.focus}</p></div>
        <div className="ck ck-next">
          <span className="cap-l"><Icon k="next" size={13} />Next action</span>
          {next ? <><p className="ck-lead"><span className="stage-i"><Icon k={next.id} size={16} /></span>{next.label}: {next.short}</p><button className="btn primary" onClick={() => act(next)}>{verb(next)} {destination(next)} <Arrow /></button></>
            : <><p className="ck-lead"><span className="stage-i good"><Icon k="done" size={16} /></span>Day closed</p><button className="btn" onClick={() => go("caseplan", { back: "today" })}>Open case plan <Arrow /></button></>}
        </div>
        <div className="ck"><span className="cap-l"><Icon k="track" size={13} />Day progress</span><p className="ck-big num">{day.doneCount}/{day.pathCount}</p><p>{open.length ? `${open.length} step${open.length === 1 ? "" : "s"} left before close-out` : closed ? "Ready for the next meeting" : "Ready to close out"}</p></div>
        <div className="ck"><span className="cap-l"><Icon k="handoff" size={13} />Ready to hand off</span><p className={"ck-big num" + (handoffs.length ? " good" : "")}>{handoffs.length}</p>{handoffs.length ? <ul className="plain tight">{handoffs.slice(-2).map((r) => <li key={r.id}>{r.text}</li>)}</ul> : <p>Results will appear as work is completed.</p>}<button className="link" onClick={toCloseout}>View handoffs <Arrow /></button></div>
      </section>

      <TodayLifecycle go={go} onReport={toReport} />

      <section className="card" id="report-handoff" tabIndex={-1} aria-label="Sample report handoff">
        <div className="sec-head"><h2>Report handoff</h2><Status sem="sample">Sample preview</Status></div>
        <p>The Project Meridian meeting record has {RELATIONSHIP_CONTEXT.meeting.decisions.toLowerCase()}. Review the source and owners before using those points in the Friday client update.</p>
        <div className="row pad"><button className="btn small" onClick={() => go(RELATIONSHIP_CONTEXT.lastContact.view, { back: "today" })}>Review meeting source <Arrow /></button><button className="btn small" onClick={() => go("caseplan", { back: "today" })}>See the next action <Arrow /></button></div>
        <small className="muted">Illustrative handoff only. No report was generated, approved, or sent.</small>
      </section>

      {ctx.group === "teamleads" && <TeamCheckIn go={go} />}

      <section aria-label="Day spine">
        <div className="sec-head"><h2>Day spine</h2><span className="muted num">{day.doneCount}/{day.pathCount} done · {steps.filter((s) => !s.on).length} other tools available</span></div>
        <ol className="spine">
          {steps.map((s) => (
            <li key={s.id} className={"sp " + s.state} aria-current={s.state === "next" ? "step" : undefined}>
              <div className="sp-top"><span className="sp-n"><Icon k={s.id} size={14} /></span><b>{s.label}</b><Info label={`${s.label}: details`}>{s.short}. Opens {destination(s)}. Completes when {WHEN_TEXT[s.when]}.</Info></div>
              <Status>{STATE[s.state]}</Status>
              <p className="sp-task">{s.done ? s.result : s.short}</p>
              <div className="sp-foot"><button className={"btn small" + (s.state === "next" ? " primary" : "")} aria-label={`${verb(s)} ${destination(s)} for ${s.label}`} onClick={() => act(s)}>{verb(s)}</button></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card" id="closeout" tabIndex={-1} aria-label="Close out">
        <div className="sec-head"><h2>Close out</h2><Status>{closed ? "Closed" : open.length ? "Waiting" : "Ready"}</Status></div>
        {handoffs.length === 0 && !closed && <div className="empty-state slim" role="status"><b>Nothing to hand off yet.</b><p>Completed steps will list their result here.</p></div>}
        {handoffs.length > 0 && <ul className="handoffs">{handoffs.map((r) => <li key={r.id}><span className="fs-step"><Icon k="handoff" size={13} />{r.label}</span><span>{r.text}</span></li>)}</ul>}
        {!closed && open.length > 0 && <p className="blocked"><Status>Waiting</Status><span>{open.length} open: {open.map((s) => s.label).join(", ")}. <b>Next:</b> {open[0].label}, {open[0].short.charAt(0).toLowerCase() + open[0].short.slice(1)}.</span><button className="btn small" onClick={() => act(open[0])}>Open {destination(open[0])}</button></p>}
        {!closed && <div className="row pad"><button className="btn primary" disabled={open.length > 0} onClick={() => patchDay((d) => ({ ...d, closed: true }))}>Close out the day</button><span className="muted">{steps[7].short}</span></div>}
        {closed && <div className="closed" role="status"><p className="status"><Icon k="done" size={15} /> Day closed. {handoffs.length} result{handoffs.length === 1 ? "" : "s"} ready for follow-up.</p><div className="row pad"><button className="btn small primary" onClick={() => go("caseplan", { back: "today" })}>Open next case plan <Arrow /></button><button className="btn small" onClick={() => patchDay((d) => ({ ...d, closed: false }))}>Reopen the day</button></div></div>}
      </section>

      <section className="card relationship" aria-label="Project Meridian thread">
        <div className="sec-head">
          <h2>Project Meridian thread</h2>
          <Status sem="sample">Sample case</Status>
        </div>
        <div className="relationship-grid">
          <div className="relationship-thread">
            <div className="relationship-profile">
              <div className="client-profile"><span className="client-mark">{RELATIONSHIP_CONTEXT.accountMark}</span><div><b>{RELATIONSHIP_CONTEXT.account}</b><small>Consumer strategy case · options review</small></div></div>
              <div className="facilitator-profile"><PersonPortrait name={RELATIONSHIP_CONTEXT.facilitator.name} src={RELATIONSHIP_CONTEXT.facilitator.portrait} size="md" /><div><span className="cap-l"><Icon k="facilitator" size={12} />Facilitator</span><b>{RELATIONSHIP_CONTEXT.facilitator.name}</b><small>Project leader</small></div></div>
            </div>
            <div className="relationship-row">
              <span className="cap-l"><Icon k="date" size={12} />Last contact</span>
              <div><b>{RELATIONSHIP_CONTEXT.lastContact.date} · {RELATIONSHIP_CONTEXT.lastContact.channel}</b><small>{RELATIONSHIP_CONTEXT.lastContact.detail}</small></div>
              <button className="link" onClick={() => go(RELATIONSHIP_CONTEXT.lastContact.view, { back: "today" })}>Open takeaways <Arrow /></button>
            </div>
            <div className="relationship-row">
              <span className="cap-l"><Icon k="handoff" size={12} />Next tasks</span>
              <ul className="relationship-list">{RELATIONSHIP_CONTEXT.takeaways.map((x) => <li key={x}>{x}</li>)}</ul>
              <button className="link" onClick={() => go("caseplan", { back: "today" })}>Open case plan <Arrow /></button>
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
              <small>{RELATIONSHIP_CONTEXT.handoff.detail} · Sample report handoff</small>
              <button className="link" onClick={toReport}>Review report handoff <Arrow /></button>
            </div>
          </div>
        </div>
        <div className="meeting-dossier" aria-label="Meeting record">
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
              <div><span className="cap-l"><Icon k="do" size={12} />Next use</span><b>Client update and Thursday follow-up</b></div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
