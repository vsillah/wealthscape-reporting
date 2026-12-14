import React, { useEffect, useState } from "react";
import { RELATIONSHIP_CONTEXT } from "./data.js";
import { Icon } from "./ui.jsx";

const { meeting, nextMeeting, lastContact } = RELATIONSHIP_CONTEXT;
const DEFAULT_LAYOUT = {
  prepare: { left: "0%", width: "34%" },
  meet: { left: "23%", width: "33%" },
  report: { left: "47%", width: "32%" },
  next: { left: "71%", width: "29%" },
};
const ACTIVE_LAYOUTS = {
  prepare: {
    prepare: { left: "0%", width: "50%" },
    meet: { left: "43%", width: "24%" },
    report: { left: "64%", width: "22%" },
    next: { left: "82%", width: "18%" },
  },
  meet: {
    prepare: { left: "0%", width: "25%" },
    meet: { left: "18%", width: "50%" },
    report: { left: "62%", width: "22%" },
    next: { left: "81%", width: "19%" },
  },
  report: {
    prepare: { left: "0%", width: "22%" },
    meet: { left: "17%", width: "30%" },
    report: { left: "40%", width: "50%" },
    next: { left: "81%", width: "19%" },
  },
  next: {
    prepare: { left: "0%", width: "22%" },
    meet: { left: "17%", width: "30%" },
    report: { left: "39%", width: "35%" },
    next: { left: "62%", width: "38%" },
  },
};
const STAGES = [
  { id: "prepare", label: "Prepare", icon: "setup", detail: nextMeeting.readiness, context: "Check the room, people, and agenda before anyone joins.", destination: "Room readiness", view: nextMeeting.view, image: "/assets/kickoff/room-readiness.webp" },
  { id: "meet", label: "Meet", icon: "transcript", detail: meeting.transcript, context: "Keep the conversation and its source record together while the work is fresh.", destination: "Meeting record", view: lastContact.view },
  { id: "report", label: "Report", icon: "handoff", detail: meeting.decisions, context: "Review decisions and owners before they become the next client update.", destination: "Sample report handoff", view: "today", image: "/assets/kickoff/notes-invite-brief.webp" },
  { id: "next", label: "Next", icon: "date", detail: `${nextMeeting.date} · ${nextMeeting.title}`, context: "Carry the approved commitments into the next conversation.", destination: "Case plan", view: "caseplan", image: "/assets/kickoff/attendee-invite.webp" },
];
const BOUNDARIES = STAGES.slice(1).map((stage, index) => ({ id: stage.id, previous: STAGES[index].id }));

export default function TodayLifecycle({ go, onReport }) {
  const [paused, setPaused] = useState(() => typeof document !== "undefined" && document.visibilityState === "hidden");
  const [activeStage, setActiveStage] = useState(null);

  useEffect(() => {
    const syncVisibility = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  const layout = activeStage ? ACTIVE_LAYOUTS[activeStage] : DEFAULT_LAYOUT;

  return <section className={`today-lifecycle${paused ? " is-paused" : ""}`} aria-label="Project Meridian workflow">
    <div className="today-lifecycle-heading"><span className="cap-l">Project Meridian · connected workday</span><span className="muted">One case thread, four views</span></div>
    <nav className={`today-lifecycle-visual${activeStage ? ` is-active-${activeStage}` : ""}`} aria-label="Open a connected workday view">
      {STAGES.map((stage) => <div className={`today-lifecycle-panel is-${stage.id}${activeStage ? activeStage === stage.id ? " is-active" : " is-dimmed" : ""}`} data-lifecycle-step={stage.id} key={stage.id} style={{ "--panel-left": layout[stage.id].left, "--panel-width": layout[stage.id].width }}>
        <div className="today-lifecycle-panel-surface">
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
          <button className="today-lifecycle-link" type="button" onMouseEnter={() => setActiveStage(stage.id)} onFocus={() => setActiveStage(stage.id)} onTouchStart={() => setActiveStage(stage.id)} onClick={() => stage.label === "Report" ? onReport() : go(stage.view, { back: "today" })} aria-expanded={activeStage === stage.id} aria-controls={`today-lifecycle-context-${stage.id}`} aria-label={`Open ${stage.label}: ${stage.destination}`}>
            <span className="today-lifecycle-icon"><Icon k={stage.icon} size={18} /></span>
            <span className="today-lifecycle-label"><strong>{stage.label}</strong><small>{stage.detail}</small><span className="today-lifecycle-context" id={`today-lifecycle-context-${stage.id}`}>{stage.context}</span></span>
          </button>
        </div>
      </div>)}
      {BOUNDARIES.map(({ id, previous }) => {
        const owner = activeStage === previous ? previous : id;
        const edgeLeft = activeStage === previous ? `calc(${layout[owner].left} + ${layout[owner].width} - var(--panel-slant))` : layout[owner].left;
        return <span className={`today-lifecycle-edge today-lifecycle-edge-${id}${activeStage === owner ? " is-active" : ""}`} aria-hidden="true" key={`edge-${id}`} style={{ "--edge-left": edgeLeft }} />;
      })}
      <span className={`today-lifecycle-edge today-lifecycle-edge-next-outer${activeStage === "next" ? " is-active" : ""}`} aria-hidden="true" style={{ "--panel-left": layout.next.left, "--panel-width": layout.next.width }} />
    </nav>
  </section>;
}
