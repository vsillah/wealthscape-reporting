import React, { useMemo, useState } from "react";
import { TEAM_LEAD_CASE_PLAN, TEAM_LEAD_SIGNALS } from "../data.js";
import { Arrow, Icon, Info, Label, PersonPortrait, Status, WsHead } from "../ui.jsx";

const findMeeting = (id) => TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings).find((meeting) => meeting.id === id);

export default function CasePlan({ ctx }) {
  const { go, setGroup } = ctx;
  const [member, setMember] = useState("jordan");
  const [expanded, setExpanded] = useState("evidence");
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const selectedMember = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === member);
  const memberByName = (name) => TEAM_LEAD_CASE_PLAN.members.find((item) => item.name === name);
  const allMeetings = TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings);
  const jordan = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === "jordan");
  const sam = TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === "sam");
  const evidence = TEAM_LEAD_CASE_PLAN.milestones.find((item) => item.id === "evidence");
  const decision = TEAM_LEAD_CASE_PLAN.milestones.find((item) => item.id === "decision");
  const clientMeeting = allMeetings.find((meeting) => decision.meetingIds.includes(meeting.id) && meeting.type === "Client");
  const evidenceOwners = [...new Set(evidence.meetingIds.map((id) => allMeetings.find((meeting) => meeting.id === id)?.owner).filter(Boolean))]
    .map((id) => TEAM_LEAD_CASE_PLAN.members.find((item) => item.id === id)?.name.split(" ")[0]).join(" and ");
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

      <section className="card case-members" aria-label="Associate case load">
        <div className="sec-head">
          <h2>Associate case load <Info label="Associate case load">Illustrative work allocation for this planning horizon. Load is a planning proxy for a conversation about capacity, not a timekeeping or performance score.</Info></h2>
          <span className="muted">{TEAM_LEAD_CASE_PLAN.horizon}</span>
        </div>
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
            </button>
          ))}
        </div>
        {selectedMember ? (
          <div className="case-member-detail">
            <div><span className="cap-l"><Icon k="track" size={12} />Selected associate</span><span className="case-selected-person"><PersonPortrait key={selectedMember.id} name={selectedMember.name} src={selectedMember.portrait} size="md" /><b>{selectedMember.name} · {selectedMember.role}</b></span></div>
            <div><span className="cap-l">Load proxy</span><b className={selectedMember.load >= 80 ? "warn" : "accent"}>{selectedMember.load}%</b></div>
            <div><span className="cap-l">Availability</span><b>{selectedMember.availability}</b></div>
            <div><span className="cap-l">Planning note</span><b>{selectedMember.note}</b></div>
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
        <div className="case-scope-note"><Status sem="sample">Sample</Status><span>Illustrative case plan only. A live version would use approved calendar, case, meeting and deliverable sources with role-based access.</span></div>
      </section>
    </div>
  );
}
