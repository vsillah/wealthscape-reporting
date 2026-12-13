import React, { useEffect, useState } from "react";
import { RELATIONSHIP_CONTEXT } from "./data.js";
import { Icon } from "./ui.jsx";

const { meeting, nextMeeting, lastContact } = RELATIONSHIP_CONTEXT;
const STAGES = [
  { label: "Prepare", icon: "setup", detail: nextMeeting.readiness, destination: "Room readiness", view: nextMeeting.view, image: "/assets/kickoff/room-readiness.webp" },
  { label: "Meet", icon: "transcript", detail: meeting.transcript, destination: "Meeting record", view: lastContact.view },
  { label: "Report", icon: "handoff", detail: meeting.decisions, destination: "Sample report handoff", view: "today", image: "/assets/kickoff/notes-invite-brief.webp" },
  { label: "Next", icon: "date", detail: `${nextMeeting.date} · ${nextMeeting.title}`, destination: "Case plan", view: "caseplan", image: "/assets/kickoff/attendee-invite.webp" },
];

export default function TodayLifecycle({ go, onReport }) {
  const [paused, setPaused] = useState(() => typeof document !== "undefined" && document.visibilityState === "hidden");

  useEffect(() => {
    const syncVisibility = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  return <section className={`today-lifecycle${paused ? " is-paused" : ""}`} aria-label="Project Meridian workflow">
    <div className="today-lifecycle-heading"><span className="cap-l">Project Meridian · connected workday</span><span className="muted">One case thread, four views</span></div>
    <nav className="today-lifecycle-visual" aria-label="Open a connected workday view">
      {STAGES.map((stage) => <div className={`today-lifecycle-panel is-${stage.label.toLowerCase()}`} key={stage.label}>
        {stage.label === "Meet" ? <div className="today-meet-modes" aria-hidden="true">
          <div className="today-meet-mode is-virtual">
            <img className="today-meet-backdrop" src="/assets/kickoff/video-option.webp" alt="" />
            <div className="today-meet-tiles">
              <img src="/assets/personas/amara-nwosu.webp" alt="" />
              <img src="/assets/personas/jordan-lee.webp" alt="" />
            </div>
            <small>Virtual</small>
          </div>
          <div className="today-meet-mode is-in-person">
            <img src="/assets/meeting/project-meridian-in-room.webp" alt="" />
            <small>In person</small>
          </div>
        </div> : <img src={stage.image} alt="" aria-hidden="true" />}
        <button className="today-lifecycle-link" type="button" onClick={() => stage.label === "Report" ? onReport() : go(stage.view, { back: "today" })} aria-label={`Open ${stage.label}: ${stage.destination}`}>
          <span className="today-lifecycle-icon"><Icon k={stage.icon} size={18} /></span>
          <span className="today-lifecycle-label"><strong>{stage.label}</strong><small>{stage.detail}</small></span>
        </button>
      </div>)}
    </nav>
  </section>;
}
