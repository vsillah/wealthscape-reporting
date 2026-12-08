import React, { useEffect, useMemo, useState } from "react";
import { RELATIONSHIP_CONTEXT, TEAM_LEAD_CASE_PLAN, TEAM_LEAD_SIGNALS, TOOLS, VENDOR_BRANDS } from "../data.js";
import { Arrow, Icon, Info, Label, PersonPortrait, ProviderMark, Status, WsHead } from "../ui.jsx";
import { MEETING_ACTIONS } from "../meetingArtifact.js";
import MeetingArtifact from "./MeetingArtifact.jsx";
import InPersonJourney from "./InPersonJourney.jsx";

const findMeeting = (id) => TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings).find((meeting) => meeting.id === id);
const LOAD_ATTENTION = 80;
const kickoffRoom = TOOLS.rooms.list.find((room) => RELATIONSHIP_CONTEXT.nextMeeting.detail.includes(room.name));
const kickoffAttendees = Number.parseInt(RELATIONSHIP_CONTEXT.meeting.participants, 10);
const ENGAGEMENT_STAGES = [
  {
    id: "kickoff", label: "Kickoff", steps: [
      { id: "signals", label: "Conversation signals", icon: "transcript", image: "/assets/kickoff/conversation-signals.webp", imageAlt: "Synthetic transcript and audio signals on a laptop", source: RELATIONSHIP_CONTEXT.meeting.source, output: `${RELATIONSHIP_CONTEXT.meeting.decisions}; ${RELATIONSHIP_CONTEXT.takeaways.length} follow-ups`, detail: "Sample transcript signals are read from the relationship fixture; no transcript service is queried." },
      { id: "notes", label: "Notes + invite brief", icon: "check", image: "/assets/kickoff/notes-invite-brief.webp", imageAlt: "Synthetic meeting notes and invite briefing sheets", source: "Meeting excerpt · Case plan", output: "Invite brief outline", detail: "The synthetic meeting excerpt and next case commitment shape a local brief outline." },
      { id: "room", label: "Room readiness", icon: "seats", image: "/assets/kickoff/room-readiness.webp", imageAlt: "Synthetic conference room with seating and video equipment", source: "Attendees · Room fixture", output: `${kickoffRoom.name}: ${kickoffRoom.seats >= kickoffAttendees ? "seats fit" : "seat check"}; mic ${kickoffRoom.checks.Microphone === "fail" ? "flagged" : "clear"}`, detail: `${RELATIONSHIP_CONTEXT.meeting.participants} are compared with ${kickoffRoom.name}'s sample seating and equipment checks. This is not a live booking or room check.` },
      { id: "video", label: "Video option", icon: "screen", image: "/assets/kickoff/video-option.webp", imageAlt: "Synthetic video meeting setup with a camera and four abstract attendees", source: "Meeting fixture", output: "Zoom option proposed", detail: "The fixture names Zoom as an illustrative option. No link is created or assigned to a real meeting.", provider: VENDOR_BRANDS.zoom },
      { id: "invite", label: "Attendee invite", icon: "date", image: "/assets/kickoff/attendee-invite.webp", imageAlt: "Synthetic unsent calendar invitation with four abstract attendees", source: "Attendees · Case plan", output: `${kickoffAttendees}-person invite draft`, detail: "A local invite draft is staged for review. No recipient, calendar, or email service is contacted.", provider: VENDOR_BRANDS.googleCalendar },
    ],
  },
  { id: "discovery", label: "Discovery" },
  { id: "milestone", label: "Milestone review" },
  { id: "readout", label: "Client readout" },
  { id: "followup", label: "Follow-up" },
];

function KickoffStepImage({ step, state }) {
  const [failed, setFailed] = useState(false);
  return <span className={`case-run-step-media${failed ? " failed" : ""}`}>{failed
    ? <span className="case-run-step-fallback" role="img" aria-label={`${step.imageAlt} (image unavailable)`}><Icon k={step.icon} size={22} /></span>
    : <img src={step.image} alt={step.imageAlt} width="640" height="360" decoding="async" onError={() => setFailed(true)} />}
    {failed
      ? <span className="case-run-step-media-state failed" role="img" aria-label={`${step.label}: image unavailable`}><Icon k="priority" size={17} /></span>
      : state !== "Running" && <span className={`case-run-step-media-state ${state === "Pending" ? "pending" : "staged"}`} role="img" aria-label={`${step.label}: ${state}`}><Icon k={state === "Pending" ? "waiting" : "done"} size={17} /></span>}
  </span>;
}

function LoadMeter({ name, load, context = "sample load" }) {
  const committed = Math.min(load, LOAD_ATTENTION);
  const attention = Math.min(Math.max(load - LOAD_ATTENTION, 0), 100 - LOAD_ATTENTION);
  const remaining = Math.max(100 - load, 0);
  const state = load > 100 ? `over capacity by ${load - 100} percentage points` : load >= LOAD_ATTENTION ? "at the sample attention threshold" : "below the sample attention threshold";
  return <span className={load > 100 ? "case-load-meter over" : "case-load-meter"} role="img" aria-label={`${name}: ${load}% ${context}, ${remaining}% unallocated; ${state}`}>
    <span className="case-load-committed" style={{ width: `${committed}%` }} />
    {attention > 0 && <span className="case-load-attention" style={{ width: `${attention}%` }} />}
    <span className="case-load-threshold" aria-hidden="true" />
  </span>;
}

export default function CasePlan({ ctx }) {
  const { go, setGroup } = ctx;
  const [member, setMember] = useState("jordan");
  const [expanded, setExpanded] = useState("evidence");
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [automationReview, setAutomationReview] = useState(null);
  const [automationStates, setAutomationStates] = useState({});
  const [automationActivity, setAutomationActivity] = useState("");
  const [scenarioLoads, setScenarioLoads] = useState({});
  const [kickoffTick, setKickoffTick] = useState(null);
  const [kickoffReviewOpen, setKickoffReviewOpen] = useState(false);
  const [followUpStaged, setFollowUpStaged] = useState(false);
  const [caseStepStaged, setCaseStepStaged] = useState(false);
  const kickoff = ENGAGEMENT_STAGES[0];
  const kickoffComplete = kickoffTick === kickoff.steps.length;
  const kickoffStaged = kickoffTick === null ? 0 : Math.min(kickoffTick, kickoff.steps.length);
  useEffect(() => {
    if (kickoffTick === null || kickoffComplete) return undefined;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 700;
    const timer = window.setTimeout(() => setKickoffTick((current) => current + 1), delay);
    return () => window.clearTimeout(timer);
  }, [kickoffTick, kickoffComplete]);
  const startKickoff = () => { setKickoffReviewOpen(false); setKickoffTick(0); };
  const resetKickoff = () => { setKickoffReviewOpen(false); setKickoffTick(null); };
  const selectedMember = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === member);
  const proposedLoad = selectedMember ? scenarioLoads[selectedMember.id] ?? selectedMember.load : null;
  const memberByName = (name) => TEAM_LEAD_CASE_PLAN.members.find((item) => item.name === name);
  const allMeetings = TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings);
  const jordan = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === "jordan");
  const sam = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === "sam");
  const evidence = TEAM_LEAD_CASE_PLAN.milestones.find((item) => item.id === "evidence");
  const decision = TEAM_LEAD_CASE_PLAN.milestones.find((item) => item.id === "decision");
  const clientMeeting = allMeetings.find((meeting) => decision.meetingIds.includes(meeting.id) && meeting.type === "Client");
  const evidenceOwners = [...new Set(evidence.meetingIds.map((id) => allMeetings.find((meeting) => meeting.id === id)?.owner).filter(Boolean))]
    .map((id) => TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === id)?.name.split(" ")[0]).join(" and ");
  const evidenceMeetings = evidence.meetingIds.map((id) => allMeetings.find((meeting) => meeting.id === id));
  const loadCheck = evidenceMeetings.find((meeting) => meeting?.type === "Planning");
  const automations = [
    {
      id: "evidence", title: "Evidence review packet", trigger: `${evidence.status}: ${evidence.title}`,
      triggerLabel: `Evidence ${evidence.status.toLowerCase()}`, triggerIcon: "check",
      source: "Case plan · Calendar · Evidence register", sourceLabel: `Milestone + ${evidenceMeetings.length} meetings`,
      output: "Local evidence packet", outputLabel: "Evidence packet",
      preview: `${evidence.deliverable}; ${evidenceMeetings.map((meeting) => meeting.title).join("; ")}.`,
      confirm: "Stage sample packet", complete: "Staged locally",
    },
    {
      id: "capacity", title: "Capacity review", trigger: `${jordan.name.split(" ")[0]} ${jordan.load}% load; ${sam.name.split(" ")[0]} ${sam.availability}`,
      triggerLabel: `${jordan.name.split(" ")[0]} ${jordan.load}% · ${sam.name.split(" ")[0]} ${sam.availability}`, triggerIcon: "track",
      source: "Associate load · Calendar", sourceLabel: "Load + load check",
      output: "Local load review", outputLabel: "Load review",
      preview: `${loadCheck.title} (${loadCheck.duration}); compare ${jordan.name} and ${sam.name} for evidence coverage.`,
      confirm: "Stage sample review", complete: "Staged locally",
    },
    {
      id: "decision", title: "Decision brief assembly", trigger: `${clientMeeting.title} · ${decision.status}`,
      triggerLabel: clientMeeting.title, triggerIcon: "date",
      source: "Case plan · Calendar", sourceLabel: "Review + milestone",
      output: "Decision brief preview", outputLabel: "Brief preview",
      preview: `${decision.title}; ${clientMeeting.title} (${clientMeeting.duration}); ${TEAM_LEAD_CASE_PLAN.case.deliverable}.`,
      confirm: "Mark preview ready", complete: "Preview ready",
    },
  ];
  const meetings = useMemo(
    () => TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings).filter((meeting) => member === "all" || meeting.owner === member),
    [member],
  );

  const showMeeting = (meeting) => {
    setMember(meeting.owner);
    setSelectedMeeting(meeting.id);
    requestAnimationFrame(() => document.getElementById("case-calendar")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const focusAssociate = (id) => {
    setMember(id);
    setSelectedMeeting(null);
    requestAnimationFrame(() => {
      const target = document.querySelector(`.case-member[data-member-id="${id}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus({ preventScroll: true });
    });
  };
  const focusMilestone = (id) => {
    setExpanded(id);
    requestAnimationFrame(() => {
      const target = document.getElementById(`case-milestone-${id}`)?.querySelector(".case-milestone-head");
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus({ preventScroll: true });
    });
  };
  const reviewAutomation = (item) => {
    setAutomationReview(item.id);
    setAutomationStates((current) => ({ ...current, [item.id]: current[item.id] === item.complete ? item.complete : "Ready for review" }));
    setAutomationActivity(`${item.title}: sample inputs opened for review. No new external action was taken.`);
  };
  const confirmAutomation = (item) => {
    setAutomationStates((current) => ({ ...current, [item.id]: item.complete }));
    setAutomationReview(null);
    setAutomationActivity(`${item.title}: ${item.complete.toLowerCase()} in this browser session only. No external action was taken.`);
  };

  return (
    <div className="ws">
      <WsHead crumb="Plan" title="Case plan" desc="See one associate’s load, the case journey and the meetings that move each milestone forward.">
        <Label>Sample planning view</Label>
        <button className="btn small" onClick={() => { setGroup("teamleads"); go("today"); }}>Back to Team leads <Arrow /></button>
      </WsHead>

      <section className="case-scope" aria-label="Case plan scope">
        <div>
          <span className="cap-l"><Icon k="scope" size={13} />Team lead lens <Info label="Case plan boundary">This surface is for team-level planning: who has room, what the case needs next and which meetings move the work forward. It does not estimate billing, utilization, sales performance or individual evaluation.</Info></span>
          <h2>{TEAM_LEAD_CASE_PLAN.case.name}</h2>
          <p>{TEAM_LEAD_CASE_PLAN.case.detail}</p>
        </div>
        <div className="case-scope-meta">
          <div><span className="cap-l">Stage</span><b>{TEAM_LEAD_CASE_PLAN.case.stage}</b></div>
          <div><span className="cap-l">Next commitment</span><b>{TEAM_LEAD_CASE_PLAN.case.next}</b></div>
          <div><span className="cap-l">Deliverable</span><b>{TEAM_LEAD_CASE_PLAN.case.deliverable}</b></div>
        </div>
      </section>

      <section className="card case-intelligence" aria-label="Case intelligence">
        <div className="sec-head">
          <h2>Case intelligence <Info label="Case intelligence reasoning">Deterministic signals from this illustrative case plan, calendar and associate load, with team-level context from the sample planning view. No live sources, employee evaluation or utilization data.</Info></h2>
          <Label>Sample signals</Label>
        </div>
        <div className="case-signal-list">
          <article className="case-signal">
            <div className="case-signal-head"><Status sem="priority">{TEAM_LEAD_SIGNALS.actions.find((action) => action.id === "rebalance")?.status ?? "Priority"}</Status><b>Capacity pressure</b></div>
            <div className="case-signal-content"><p>{jordan.name.split(" ")[0]} is at {jordan.load}% sample load; {sam.name.split(" ")[0]} has {sam.availability} for evidence work.</p><span className="case-signal-source">Associate load</span><Info label="Capacity signal reasoning">The percentages and availability come from the synthetic associate case-load fixture. The priority label follows the sample team-lead planning action, not a staffing or performance assessment.</Info></div>
            <button className="link" onClick={() => focusAssociate(sam.id)}>Review {sam.name.split(" ")[0]}’s capacity <Arrow /></button>
          </article>
          <article className="case-signal">
            <div className="case-signal-head"><Status sem="next">{evidence.status}</Status><b>Milestone risk</b></div>
            <div className="case-signal-content"><p>{evidence.title} is {evidence.status.toLowerCase()}; {evidenceOwners} own its {evidence.meetingIds.length} linked meetings.</p><span className="case-signal-source">Case plan · Calendar</span><Info label="Milestone signal reasoning">The milestone status and meeting ownership are derived from the illustrative roadmap and calendar. This is a planning prompt, not a predicted risk score.</Info></div>
            <button className="link" onClick={() => focusMilestone(evidence.id)}>Open evidence milestone <Arrow /></button>
          </article>
          <article className="case-signal">
            <div className="case-signal-head"><Status sem="next">{decision.status}</Status><b>Next commitment readiness</b></div>
            <div className="case-signal-content"><p>{TEAM_LEAD_CASE_PLAN.case.next} {clientMeeting.title.toLowerCase()} is owned by {memberByName(decision.owner).name.split(" ")[0]}; {TEAM_LEAD_CASE_PLAN.case.deliverable.toLowerCase()} follows.</p><span className="case-signal-source">Case plan · Calendar</span><Info label="Commitment signal reasoning">The next commitment, client meeting owner and deliverable are taken from the synthetic case and calendar fixtures. Readiness is a review prompt, not a completed-state claim.</Info></div>
            <button className="link" onClick={() => showMeeting(clientMeeting)}>Show client review on calendar <Arrow /></button>
          </article>
        </div>
      </section>

      <section className="card case-automation" aria-label="Automation opportunities">
        <div className="sec-head">
          <h2>Automation opportunities <Info label="Automation opportunity boundary">These are deterministic sample workflows from the illustrative case fixture. Review opens a local preview; staging changes only this page state. Nothing is sent, scheduled, persisted or generated by a live provider.</Info></h2>
          <Label>Review-only sample</Label>
        </div>
        <div className="case-automation-insight"><b>Why now</b><span>{evidence.status} evidence</span><span>{sam.name.split(" ")[0]} {sam.availability}</span><span>Client review next</span><Info label="Automation insight reasoning">{evidence.title} is {evidence.status.toLowerCase()} while {sam.name.split(" ")[0]} has {sam.availability}; {clientMeeting.title.toLowerCase()} is the upcoming client commitment. These are synthetic planning signals.</Info></div>
        <div className="case-automation-list">
          {automations.map((item) => <article className="case-automation-row" key={item.id}>
            <div className="case-automation-name"><span className="st-chip">{automationStates[item.id] ?? "Needs review"}</span><b>{item.title}</b></div>
            <div className="case-automation-flow" aria-label={`${item.title} flow: trigger ${item.trigger}; source ${item.source}; local output ${item.output}`}>
              <div className="case-automation-step"><Icon k={item.triggerIcon} size={16} /><span><small>Trigger</small><b>{item.triggerLabel}</b></span><Info label={`${item.title} trigger`}>{item.trigger}</Info></div>
              <span className="case-automation-arrow" aria-hidden="true"><Arrow /></span>
              <div className="case-automation-step"><Icon k="scope" size={16} /><span><small>Source signals</small><b>{item.sourceLabel}</b></span><Info label={`${item.title} sources`}>{item.source}. Synthetic case fixture only.</Info></div>
              <span className="case-automation-arrow" aria-hidden="true"><Arrow /></span>
              <div className="case-automation-step"><Icon k="transcript" size={16} /><span><small>Local output</small><b>{item.outputLabel}</b></span><Info label={`${item.title} output`}>{item.output}. Review-only browser-session state; nothing is sent or persisted.</Info></div>
            </div>
            <button className="link" onClick={() => reviewAutomation(item)} aria-expanded={automationReview === item.id}>Review before staging <Arrow /></button>
            {automationReview === item.id && <div className="case-automation-review">
              <div><span className="cap-l">Sample preview · review gate</span><p>{item.preview}</p><small>Local fixture data only. No message, meeting, provider call or employee assessment.</small></div>
              <div className="row"><button className="btn small primary" onClick={() => confirmAutomation(item)}>{item.confirm}</button><button className="btn small" onClick={() => setAutomationReview(null)}>Close review</button></div>
            </div>}
          </article>)}
        </div>
        {automationActivity && <p className="case-automation-activity" role="status" aria-live="polite">{automationActivity}</p>}
      </section>

      <section className="card case-journey" aria-label="Engagement journey automation">
        <div className="sec-head"><h2>Engagement journey <Info label="Journey automation boundary">Only kickoff has a sample run. Every step uses synthetic fixtures and stages a local preview. The five visuals are synthetic sample imagery, including a derivative of the existing synthetic room asset. No transcript, notes, room, conferencing, invite, email, or calendar provider is contacted; nothing is saved or sent.</Info></h2><Label>Review-only sample</Label></div>
        <div className="case-journey-stages" aria-label="Engagement stages">{ENGAGEMENT_STAGES.map((stage) => <span key={stage.id} className={stage.id === kickoff.id ? "current" : "future"}>{stage.label}{stage.id !== kickoff.id && <small>Later</small>}</span>)}</div>
        <div className="case-run-head"><div><span className="cap-l">Stage 1 · kickoff</span><b>Run recommended steps</b></div><div className="row"><button className={kickoffTick === null ? "btn small primary" : "btn small"} disabled={kickoffTick !== null && !kickoffComplete} onClick={startKickoff}>{kickoffComplete ? "Replay kickoff" : kickoffTick === null ? "Run kickoff steps" : "Running kickoff…"}</button><button className="link" disabled={kickoffTick === null} onClick={resetKickoff}>Reset run</button></div></div>
        <div className="case-run-progress"><span>{kickoffStaged}/{kickoff.steps.length} staged locally</span><div role="progressbar" aria-label="Kickoff staging progress" aria-valuemin="0" aria-valuemax={kickoff.steps.length} aria-valuenow={kickoffStaged}>{kickoff.steps.map((step, index) => <i key={step.id} className={index < kickoffStaged ? "complete" : ""} />)}</div></div>
        <div className="case-run-trace" role="list" aria-label="Kickoff step trace">{kickoff.steps.map((step, index) => {
          const state = kickoffTick === null || index > kickoffTick ? "Pending" : kickoffTick === index ? "Running" : "Staged locally";
          return <div className={`case-run-step ${state === "Running" ? "running" : state === "Staged locally" ? "staged" : "pending"}`} role="listitem" key={step.id}>
            <KickoffStepImage step={step} state={state} />
            <span className="case-run-step-icon"><Icon k={state === "Staged locally" ? "done" : step.icon} size={16} /></span>
            <span className="case-run-step-text"><span className="case-run-step-label"><b>{step.label}</b>{step.provider && <ProviderMark mark={step.provider.mark} tone={step.provider.tone} label={step.provider.brandLabel || step.provider.name} brandIcon={step.provider.brandIcon} size={20} />}</span><small>{state}</small></span>
            <Info label={`${step.label} sample source`}>{step.source}. {step.detail} Output: {step.output}.</Info>
          </div>;
        })}</div>
        {kickoffComplete && <div className="case-run-gate" role="status"><span><Icon k="priority" size={15} /><b>Review required</b><small>{kickoff.steps.length} outputs staged in this page only</small></span><button className="btn small primary" onClick={() => setKickoffReviewOpen((open) => !open)} aria-expanded={kickoffReviewOpen}>{kickoffReviewOpen ? "Hide staged outputs" : "Review staged outputs"}</button></div>}
        {kickoffReviewOpen && kickoffComplete && <div className="case-run-review" aria-label="Staged kickoff outputs"><span className="cap-l">Local preview · no outbound action</span><ul>{kickoff.steps.map((step) => <li key={step.id}><b>{step.label}</b><span>{step.output}</span></li>)}</ul><small>Review these sample outputs before any real invitation, room, or meeting workflow.</small></div>}
      </section>

      <MeetingArtifact
        followUpStaged={followUpStaged}
        caseStepStaged={caseStepStaged}
        onStageFollowUp={() => setFollowUpStaged(true)}
        onStageCaseStep={() => setCaseStepStaged(true)}
      />
      <InPersonJourney followUpStaged={followUpStaged} caseStepStaged={caseStepStaged} onStageFollowUp={() => setFollowUpStaged(true)} onStageCaseStep={() => setCaseStepStaged(true)} />

      <section className="card case-members" aria-label="Associate case load">
        <div className="sec-head">
          <h2>Associate case load <Info label="Associate case load">Illustrative work allocation for this planning horizon. Filled meter shows committed sample load; the unfilled portion shows unallocated capacity. Amber marks the sample attention band from 80% to 100%. Load is a planning proxy, not timekeeping, utilization or a performance score.</Info></h2>
          <span className="muted">{TEAM_LEAD_CASE_PLAN.horizon}</span>
        </div>
        <div className="case-load-key" aria-label="Load meter key"><span><i className="committed" />Committed</span><span><i className="unallocated" />Unallocated</span><span><i className="attention" />Attention ≥80%</span></div>
        <div className="case-member-grid" role="tablist" aria-label="Associate case load">
          <button className={member === "all" ? "case-member all-members selected" : "case-member all-members"} role="tab" aria-selected={member === "all"} onClick={() => { setMember("all"); setSelectedMeeting(null); }}>
            <span className="case-portrait-stack" aria-hidden="true">
              {TEAM_LEAD_CASE_PLAN.members.map((item) => <PersonPortrait key={item.id} name={item.name} src={item.portrait} decorative />)}
            </span>
            <span><b>All team members</b><small>6 meetings · 4 milestones</small></span>
          </button>
          {TEAM_LEAD_CASE_PLAN.members.map((item) => (
            <button key={item.id} data-member-id={item.id} className={member === item.id ? "case-member selected" : "case-member"} role="tab" aria-selected={member === item.id} onClick={() => { setMember(item.id); setSelectedMeeting(null); }}>
              <PersonPortrait name={item.name} src={item.portrait} decorative />
              <span><b>{item.name}</b><small>{item.role} · {item.openCases} open cases</small></span>
              <strong className={item.load >= 80 ? "warn" : item.load >= 70 ? "accent" : "good"}>{item.load}%</strong>
              <span className="case-member-meter"><LoadMeter name={item.name} load={item.load} />{item.load >= LOAD_ATTENTION && <small>At sample threshold</small>}</span>
            </button>
          ))}
        </div>
        {selectedMember ? (
          <div className="case-member-detail">
            <div><span className="cap-l"><Icon k="track" size={12} />Selected associate</span><span className="case-selected-person"><PersonPortrait key={selectedMember.id} name={selectedMember.name} src={selectedMember.portrait} size="md" /><b>{selectedMember.name} · {selectedMember.role}</b></span></div>
            <div><span className="cap-l">Current sample load</span><b className={selectedMember.load >= 80 ? "warn" : "accent"}>{selectedMember.load}%</b><LoadMeter name={selectedMember.name} load={selectedMember.load} /></div>
            <div><span className="cap-l">Availability</span><b>{selectedMember.availability}</b></div>
            <div><span className="cap-l">Planning note</span><b>{selectedMember.note}</b></div>
            <div className="case-scenario">
              <div className="case-scenario-head"><div><span className="cap-l">Planning scenario <Info label="Proposed allocation boundary">A local what-if adjustment to the synthetic planning proxy. It does not change the case fixture, calendar, observed telemetry, employee evaluation, billing or utilization. Nothing is saved or sent.</Info></span><label htmlFor="case-proposed-allocation">Proposed allocation for {selectedMember.name}</label></div><output htmlFor="case-proposed-allocation">{proposedLoad}%</output></div>
              <input id="case-proposed-allocation" type="range" min="0" max="120" step="1" value={proposedLoad} onChange={(event) => setScenarioLoads((current) => ({ ...current, [selectedMember.id]: Number(event.target.value) }))} />
              <LoadMeter name={selectedMember.name} load={proposedLoad} context="proposed allocation" />
              <div className="case-scenario-foot"><span>Current sample {selectedMember.load}%</span><span className={proposedLoad >= LOAD_ATTENTION ? "warn" : ""}>{proposedLoad > 100 ? `${proposedLoad - 100} points over capacity` : proposedLoad >= LOAD_ATTENTION ? "Attention band" : `${100 - proposedLoad}% unallocated`}</span><button className="link" disabled={proposedLoad === selectedMember.load} onClick={() => setScenarioLoads((current) => ({ ...current, [selectedMember.id]: selectedMember.load }))}>Reset to current</button></div>
            </div>
          </div>
        ) : (
          <div className="case-member-detail"><span className="muted">Select an associate to focus the calendar. Load values are synthetic planning signals.</span></div>
        )}
      </section>

      <section className="card case-calendar" id="case-calendar" aria-label="Case calendar">
        <div className="sec-head">
          <h2>Case calendar <Info label="Case calendar">A compact view of meetings attached to the selected case. Meeting blocks are fixtures that show how a live calendar connector could support planning.</Info></h2>
          <div className="row"><Status sem="sample">Synthetic calendar</Status><span className="muted">{meetings.length} meetings in view</span></div>
        </div>
        <div className="case-calendar-grid">
          {TEAM_LEAD_CASE_PLAN.calendar.map((day) => {
            const dayMeetings = day.meetings.filter((meeting) => member === "all" || meeting.owner === member);
            return (
              <div className="case-day" key={day.id}>
                <div className="case-day-head"><b>{day.label}</b><span>{day.date}</span></div>
                <div className="case-meeting-stack">
                  {dayMeetings.length ? dayMeetings.map((meeting) => {
                    const owner = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === meeting.owner);
                    return <button key={meeting.id} className={selectedMeeting === meeting.id ? "case-meeting selected" : "case-meeting"} aria-pressed={selectedMeeting === meeting.id} onClick={() => setSelectedMeeting(meeting.id)}>
                      <span className="case-meeting-time">{meeting.time}<small>{meeting.duration}</small></span>
                      <span><b>{meeting.title}</b><span className="case-owner"><PersonPortrait name={owner.name} src={owner.portrait} size="xs" decorative /><small>{owner.name} · {meeting.type}</small></span></span>
                    </button>;
                  }) : <span className="case-empty">No meetings</span>}
                </div>
              </div>
            );
          })}
        </div>
        {followUpStaged && <div className="case-selected-note" id="case-local-meeting-draft" role="status" tabIndex={-1}><Icon k="date" size={13} /><b>{MEETING_ACTIONS.followUp.title}</b><span className="muted">Sample draft staged locally · no invitation sent</span></div>}
        {selectedMeeting && <div className="case-selected-note"><Icon k="date" size={13} />Selected: <b>{findMeeting(selectedMeeting)?.title}</b><span className="muted">Use the roadmap below to see the milestone it advances.</span></div>}
      </section>

      <section className="card case-roadmap" aria-label="Case roadmap">
        <div className="sec-head">
          <h2>Case roadmap <Info label="Case roadmap">Milestones are the deliverables that connect the day-to-day workload to a client decision. Expand one to see the meetings required to move it forward.</Info></h2>
          <span className="muted">4 milestones · {TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings).length} meetings</span>
        </div>
        <div className="roadmap-line" aria-hidden="true" />
        <div className="case-milestones">
          {TEAM_LEAD_CASE_PLAN.milestones.map((milestone, index) => {
            const open = expanded === milestone.id;
            const owner = memberByName(milestone.owner);
            return (
              <article id={`case-milestone-${milestone.id}`} className={open ? "case-milestone expanded" : "case-milestone"} key={milestone.id}>
                <button className="case-milestone-head" aria-expanded={open} onClick={() => setExpanded(open ? null : milestone.id)}>
                  <span className="case-milestone-index">{index + 1}</span>
                  <span className="case-milestone-main"><span className="cap-l case-milestone-owner"><PersonPortrait name={owner.name} src={owner.portrait} size="xs" decorative />{milestone.due} · {milestone.owner}</span><b>{milestone.title}</b><small>{milestone.deliverable}</small></span>
                  <Status sem={milestone.status === "Done" ? "done" : milestone.status === "In progress" || milestone.status === "Next" ? "next" : "open"}>{milestone.status}</Status>
                  <Icon k={open ? "done" : "next"} size={15} />
                </button>
                {open && <div className="case-milestone-body">
                  <p>{milestone.note}</p>
                  <div className="case-meeting-list">
                    <span className="cap-l"><Icon k="transcript" size={12} />Meetings to achieve this milestone</span>
                    {milestone.meetingIds.map((meetingId) => {
                      const meeting = findMeeting(meetingId);
                      const owner = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === meeting.owner);
                      return <div className="case-meeting-detail" key={meeting.id}>
                        <div className="case-meeting-detail-content"><PersonPortrait name={owner.name} src={owner.portrait} size="xs" decorative /><span><b>{meeting.time} · {meeting.title}</b><small>{meeting.duration} · {meeting.type} · {owner.name}</small></span></div>
                        <button className="link" onClick={() => showMeeting(meeting)}>Show on calendar <Arrow /></button>
                      </div>;
                    })}
                  </div>
                </div>}
              </article>
            );
          })}
        </div>
        {caseStepStaged && <div className="case-selected-note" id="case-local-next-step" role="status" tabIndex={-1}><Icon k="plan" size={13} /><b>New local next step:</b><span>{MEETING_ACTIONS.caseStep.title}</span><span className="muted">Sample case-plan draft · no live report changed</span></div>}
        <div className="case-scope-note"><Status sem="sample">Sample</Status><span>Illustrative case plan only. A live version would use approved calendar, case, meeting and deliverable sources with role-based access.</span></div>
      </section>
    </div>
  );
}
