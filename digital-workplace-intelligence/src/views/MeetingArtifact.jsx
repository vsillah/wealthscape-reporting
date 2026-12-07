import React, { useRef, useState } from "react";
import { TEAM_LEAD_CASE_PLAN } from "../data.js";
import { MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, MEETING_VARIANTS, actionTarget, cueAtTime } from "../meetingArtifact.js";
import { Arrow, Icon, Label, PersonPortrait, Status } from "../ui.jsx";

const speakerById = Object.fromEntries(TEAM_LEAD_CASE_PLAN.members.map((member) => [member.id, member]));
const timeLabel = (seconds) => `0:${String(seconds).padStart(2, "0")}`;

export default function MeetingArtifact({ followUpStaged, caseStepStaged, onStageFollowUp, onStageCaseStep }) {
  const video = useRef(null);
  const audio = useRef(null);
  const [variant, setVariant] = useState("video");
  const [activeCue, setActiveCue] = useState(MEETING_CUES[0].id);
  const [mediaError, setMediaError] = useState(false);
  const media = () => variant === "video" ? video.current : audio.current;

  const selectVariant = (next) => {
    if (next === variant) return;
    video.current?.pause();
    audio.current?.pause();
    setVariant(next);
    setActiveCue(MEETING_CUES[0].id);
    setMediaError(false);
  };

  const seekCue = (id) => {
    const cue = MEETING_CUES.find((item) => item.id === id);
    if (!cue || !media()) return;
    media().currentTime = cue.start;
    setActiveCue(id);
  };
  const activateCueAction = (cue) => {
    seekCue(cue.id);
    media()?.pause();
    if (cue.action === "followUp") onStageFollowUp();
    if (cue.action === "caseStep") onStageCaseStep();
    requestAnimationFrame(() => {
      const target = document.getElementById(actionTarget(cue.action));
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus({ preventScroll: true });
    });
  };
  const actionIsStaged = (cue) => cue.action === "followUp" ? followUpStaged : caseStepStaged;
  const cueTime = (id) => timeLabel(MEETING_CUES.find((cue) => cue.id === id).start);

  return (
    <section className="card case-artifact" aria-label="Synthetic meeting artifact">
      <div className="sec-head">
        <div><span className="cap-l"><Icon k="transcript" size={12} />Meeting to next action</span><h2>Options review excerpt</h2></div>
        <Label>Synthetic meeting · local prototype</Label>
      </div>
      <p className="case-artifact-intro">A short sample conversation connects the transcript to a follow up and the case plan.</p>
      <div className="case-artifact-variants" role="group" aria-label="Meeting format">
        {Object.entries(MEETING_VARIANTS).map(([id, item]) => <button key={id} type="button" className={variant === id ? "case-artifact-variant active" : "case-artifact-variant"} aria-pressed={variant === id} onClick={() => selectVariant(id)}>{item.label}</button>)}
      </div>
      <div className="case-artifact-main">
        <div className="case-artifact-player">
          {variant === "video" ? <video ref={video} controls playsInline preload="metadata" aria-label="Synthetic Project Meridian video conference excerpt" onTimeUpdate={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onSeeked={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onError={() => setMediaError(true)}>
            <source src="/assets/meeting/project-meridian-synthetic.mp4?v=provider-3" type="video/mp4" />
            Your browser cannot play this synthetic meeting clip. The transcript remains available below.
          </video> : <>
            <div className="case-artifact-room" role="img" aria-label="Illustrative in-person seating composition of Amara Nwosu, Jordan Lee, and Sam Okafor together in a synthetic conference room">
              <img className="case-artifact-room-backdrop" src={MEETING_VARIANTS.inPerson.room} alt="" />
              <span className="case-artifact-room-label">Synthetic room · illustrative seating</span>
              <div className="case-artifact-seats">{TEAM_LEAD_CASE_PLAN.members.map((person) => <div key={person.id} className={MEETING_CUES.find((cue) => cue.id === activeCue)?.speaker === person.id ? "case-artifact-seat active" : "case-artifact-seat"}><img src={person.portrait} alt="" /><span>{person.name}</span></div>)}</div>
            </div>
            <audio ref={audio} controls preload="metadata" aria-label="Synthetic Project Meridian in-person meeting audio" onTimeUpdate={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onSeeked={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onError={() => setMediaError(true)}>
              <source src={MEETING_VARIANTS.inPerson.media} type="audio/mp4" />
              Your browser cannot play this synthetic meeting audio. The transcript remains available.
            </audio>
          </>}
          {mediaError && <p className="case-artifact-error" role="alert">The sample {variant === "video" ? "video" : "audio"} could not load. The transcript and notes remain available.</p>}
          <div className="case-artifact-people" aria-label="Synthetic participants">
            {TEAM_LEAD_CASE_PLAN.members.map((person) => <span key={person.id} className={MEETING_CUES.find((cue) => cue.id === activeCue)?.speaker === person.id ? "active" : ""}><PersonPortrait name={person.name} src={person.portrait} size="xs" decorative />{person.name}</span>)}
          </div>
          <small>{variant === "video" ? "Fictional portraits animated with HeyGen and synthetic ElevenLabs voices." : "Illustrative seating composition from existing synthetic room and fictional portrait assets; original synthetic ElevenLabs voices."} No meeting was recorded; no client data or live meeting provider was used.</small>
        </div>
        <div className="case-artifact-transcript">
          <div className="case-artifact-subhead"><h3>Transcript</h3><span className="muted">Select a line to seek</span></div>
          <div className="case-artifact-cues">
            {MEETING_CUES.map((cue) => {
              const actionIndex = cue.text.indexOf(cue.actionText);
              return <article key={cue.id} className="case-artifact-cue" aria-current={activeCue === cue.id ? "true" : undefined}>
                <button className="case-artifact-cue-seek" onClick={() => seekCue(cue.id)} aria-label={`Seek to ${timeLabel(cue.start)} ${speakerById[cue.speaker].name}`}>
                  <span className="num">{timeLabel(cue.start)}</span>
                  <span><b>{speakerById[cue.speaker].name}</b><small>{cue.text.slice(0, actionIndex)}<mark>{cue.actionText}</mark>{cue.text.slice(actionIndex + cue.actionText.length)}</small></span>
                </button>
                <button className="link case-artifact-cue-action" onClick={() => activateCueAction(cue)}>{actionIsStaged(cue) ? `View staged ${cue.action === "followUp" ? "invite" : "plan step"}` : cue.actionLabel} <Arrow /></button>
              </article>;
            })}
          </div>
        </div>
      </div>
      <div className="case-artifact-notes">
        <div className="case-artifact-subhead"><h3>Notes & takeaways</h3><span className="muted">Derived from the sample lines</span></div>
        <div className="case-artifact-note-grid">
          {MEETING_NOTES.map((note) => <div className="case-artifact-note" key={note.id}>
            <span className="cap-l">{note.label}</span><p>{note.text}</p>
            <button className="link" onClick={() => seekCue(note.cueIds[0])}>Source · {cueTime(note.cueIds[0])}</button>
          </div>)}
        </div>
      </div>
      <div className="case-artifact-actions">
        <div className="case-artifact-subhead"><h3>Next actions</h3><span className="muted">Local review only</span></div>
        <div className="case-artifact-action-grid">
          <div className="case-artifact-action">
            <div><Status sem={followUpStaged ? "done" : "next"}>{followUpStaged ? "Staged locally" : "Ready to stage"}</Status><b>{MEETING_ACTIONS.followUp.title}</b><p>{MEETING_ACTIONS.followUp.detail}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.followUp.sourceCue)}>Source · {cueTime(MEETING_ACTIONS.followUp.sourceCue)}</button></div>
            <button className="btn small" disabled={followUpStaged} onClick={onStageFollowUp}>{followUpStaged ? "Meeting draft staged" : "Stage meeting draft"}</button>
          </div>
          <div className="case-artifact-action">
            <div><Status sem={caseStepStaged ? "done" : "next"}>{caseStepStaged ? "Added locally" : "Ready to add"}</Status><b>Case-plan next step</b><p>{MEETING_ACTIONS.caseStep.title}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.caseStep.sourceCue)}>Source · {cueTime(MEETING_ACTIONS.caseStep.sourceCue)}</button></div>
            <button className="btn small" disabled={caseStepStaged} onClick={onStageCaseStep}>{caseStepStaged ? "Step added to plan" : "Add to case plan"}</button>
          </div>
        </div>
        <p className="case-artifact-boundary">Actions update this browser session only. Nothing is sent, scheduled, saved to a provider, or added to a live report.</p>
      </div>
    </section>
  );
}
