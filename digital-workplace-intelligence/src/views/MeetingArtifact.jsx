import React, { useRef, useState } from "react";
import { TEAM_LEAD_CASE_PLAN } from "../data.js";
import { MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, cueAtTime } from "../meetingArtifact.js";
import { Icon, Label, PersonPortrait, Status } from "../ui.jsx";

const speakerById = Object.fromEntries(TEAM_LEAD_CASE_PLAN.members.map((member) => [member.id, member]));
const timeLabel = (seconds) => `0:${String(seconds).padStart(2, "0")}`;

export default function MeetingArtifact({ followUpStaged, caseStepStaged, onStageFollowUp, onStageCaseStep }) {
  const video = useRef(null);
  const [activeCue, setActiveCue] = useState(MEETING_CUES[0].id);
  const [mediaError, setMediaError] = useState(false);

  const seekCue = (id) => {
    const cue = MEETING_CUES.find((item) => item.id === id);
    if (!cue || !video.current) return;
    video.current.currentTime = cue.start;
    setActiveCue(id);
  };

  return (
    <section className="card case-artifact" aria-label="Synthetic meeting artifact">
      <div className="sec-head">
        <div><span className="cap-l"><Icon k="transcript" size={12} />Meeting to next action</span><h2>Options review excerpt</h2></div>
        <Label>Synthetic meeting · local prototype</Label>
      </div>
      <p className="case-artifact-intro">A short sample conversation connects the transcript to a follow up and the case plan.</p>
      <div className="case-artifact-main">
        <div className="case-artifact-player">
          <video ref={video} controls playsInline preload="metadata" aria-label="Synthetic Project Meridian video conference excerpt" onTimeUpdate={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onSeeked={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onError={() => setMediaError(true)}>
            <source src="/assets/meeting/project-meridian-synthetic.mp4" type="video/mp4" />
            Your browser cannot play this synthetic meeting clip. The transcript remains available below.
          </video>
          {mediaError && <p className="case-artifact-error" role="alert">The sample video could not load. The transcript and notes remain available.</p>}
          <div className="case-artifact-people" aria-label="Synthetic participants">
            {TEAM_LEAD_CASE_PLAN.members.map((person) => <span key={person.id} className={MEETING_CUES.find((cue) => cue.id === activeCue)?.speaker === person.id ? "active" : ""}><PersonPortrait name={person.name} src={person.portrait} size="xs" decorative />{person.name}</span>)}
          </div>
          <small>Illustrative voices and portraits. No call, recording, client data, or meeting provider was used.</small>
        </div>
        <div className="case-artifact-transcript">
          <div className="case-artifact-subhead"><h3>Transcript</h3><span className="muted">Select a line to seek</span></div>
          <div className="case-artifact-cues">
            {MEETING_CUES.map((cue) => <button key={cue.id} className="case-artifact-cue" aria-current={activeCue === cue.id ? "true" : undefined} onClick={() => seekCue(cue.id)}>
              <span className="num">{timeLabel(cue.start)}</span>
              <span><b>{speakerById[cue.speaker].name}</b><small>{cue.text}</small></span>
            </button>)}
          </div>
        </div>
      </div>
      <div className="case-artifact-notes">
        <div className="case-artifact-subhead"><h3>Notes & takeaways</h3><span className="muted">Derived from the sample lines</span></div>
        <div className="case-artifact-note-grid">
          {MEETING_NOTES.map((note) => <div className="case-artifact-note" key={note.id}>
            <span className="cap-l">{note.label}</span><p>{note.text}</p>
            <button className="link" onClick={() => seekCue(note.cueIds[0])}>Source · {timeLabel(MEETING_CUES.find((cue) => cue.id === note.cueIds[0]).start)}</button>
          </div>)}
        </div>
      </div>
      <div className="case-artifact-actions">
        <div className="case-artifact-subhead"><h3>Next actions</h3><span className="muted">Local review only</span></div>
        <div className="case-artifact-action-grid">
          <div className="case-artifact-action">
            <div><Status sem={followUpStaged ? "done" : "next"}>{followUpStaged ? "Staged locally" : "Ready to stage"}</Status><b>{MEETING_ACTIONS.followUp.title}</b><p>{MEETING_ACTIONS.followUp.detail}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.followUp.sourceCue)}>Source · 0:10</button></div>
            <button className="btn small" disabled={followUpStaged} onClick={onStageFollowUp}>{followUpStaged ? "Meeting draft staged" : "Stage meeting draft"}</button>
          </div>
          <div className="case-artifact-action">
            <div><Status sem={caseStepStaged ? "done" : "next"}>{caseStepStaged ? "Added locally" : "Ready to add"}</Status><b>Case-plan next step</b><p>{MEETING_ACTIONS.caseStep.title}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.caseStep.sourceCue)}>Source · 0:00</button></div>
            <button className="btn small" disabled={caseStepStaged} onClick={onStageCaseStep}>{caseStepStaged ? "Step added to plan" : "Add to case plan"}</button>
          </div>
        </div>
        <p className="case-artifact-boundary">Actions update this browser session only. Nothing is sent, scheduled, saved to a provider, or added to a live report.</p>
      </div>
    </section>
  );
}
