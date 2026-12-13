import React, { useEffect, useState } from "react";
import { RELATIONSHIP_CONTEXT } from "./data.js";
import { Icon } from "./ui.jsx";

const { meeting, nextMeeting, handoff, lastContact } = RELATIONSHIP_CONTEXT;
const STAGES = [
  { label: "Prepare", icon: "setup", detail: nextMeeting.readiness, destination: "Room readiness", view: nextMeeting.view },
  { label: "Meet", icon: "transcript", detail: meeting.transcript, destination: "Meeting record", view: lastContact.view },
  { label: "Report", icon: "handoff", detail: meeting.decisions, destination: handoff.report, view: handoff.view },
  { label: "Next", icon: "date", detail: `${nextMeeting.date} · ${nextMeeting.title}`, destination: "Case plan", view: "caseplan" },
];

export default function TodayLifecycle({ go }) {
  const [paused, setPaused] = useState(() => typeof document !== "undefined" && document.visibilityState === "hidden");

  useEffect(() => {
    const syncVisibility = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  return <section className={`today-lifecycle${paused ? " is-paused" : ""}`} aria-label="Project Meridian workflow">
    <div className="today-lifecycle-heading"><span className="cap-l">Project Meridian · connected workday</span><span className="muted">One case thread, four views</span></div>
    <div className="today-lifecycle-visual" aria-hidden="true">
      <div className="today-lifecycle-panel is-prepare"><img src="/assets/kickoff/room-readiness.webp" alt="" /><span>Prepare</span></div>
      <div className="today-lifecycle-panel is-meet"><img src="/assets/kickoff/video-option.webp" alt="" /><span>Meet</span></div>
      <div className="today-lifecycle-panel is-report"><img src="/assets/kickoff/notes-invite-brief.webp" alt="" /><span>Report</span></div>
      <div className="today-lifecycle-panel is-next"><img src="/assets/kickoff/attendee-invite.webp" alt="" /><span>Next</span></div>
    </div>
    <nav className="today-lifecycle-views" aria-label="Open a connected workday view">
      {STAGES.map((stage) => <button key={stage.label} type="button" onClick={() => go(stage.view, { back: "today" })} aria-label={`Open ${stage.label}: ${stage.destination}`}>
        <span className="today-lifecycle-icon"><Icon k={stage.icon} size={20} /></span>
        <span className="today-lifecycle-label">{stage.label}<span className="today-lifecycle-destination">{stage.destination}</span></span>
        <small>{stage.detail}</small>
      </button>)}
    </nav>
  </section>;
}
