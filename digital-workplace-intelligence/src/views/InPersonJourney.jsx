import React, { useRef, useState } from "react";
import { TEAM_LEAD_CASE_PLAN, TOOLS } from "../data.js";
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, actionTarget, cueAtTime } from "../meetingArtifact.js";
import { Arrow, Icon, Label, PersonPortrait, Status } from "../ui.jsx";

const room = TOOLS.rooms.list.find((item) => item.id === IN_PERSON_JOURNEY.roomId);
const people = TEAM_LEAD_CASE_PLAN.members;
const speakerById = Object.fromEntries(people.map((person) => [person.id, person]));
const timeLabel = (seconds) => `0:${String(seconds).padStart(2, "0")}`;

export default function InPersonJourney({ followUpStaged, caseStepStaged, onStageFollowUp, onStageCaseStep }) {
  const audio = useRef(null);
  const [stage, setStage] = useState("Prep");
  const [activeCue, setActiveCue] = useState(MEETING_CUES[0].id);
  const [sharingStaged, setSharingStaged] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const speaker = MEETING_CUES.find((cue) => cue.id === activeCue)?.speaker ?? "amara";
  const cueTime = (id) => timeLabel(MEETING_CUES.find((cue) => cue.id === id).start);
  const actionIsStaged = (cue) => cue.action === "followUp" ? followUpStaged : caseStepStaged;

  const seekCue = (id) => {
    const cue = MEETING_CUES.find((item) => item.id === id);
    if (!cue) return;
    if (audio.current) audio.current.currentTime = cue.start;
    setActiveCue(id);
  };
  const activateCueAction = (cue) => {
    seekCue(cue.id);
    audio.current?.pause();
    if (cue.action === "followUp") onStageFollowUp();
    if (cue.action === "caseStep") onStageCaseStep();
    requestAnimationFrame(() => {
      const target = document.getElementById(actionTarget(cue.action));
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.focus({ preventScroll: true });
    });
  };

  return <section className="card case-inperson" aria-label="In-person meeting journey">
    <div className="sec-head"><div><span className="cap-l"><Icon k="seats" size={12} />In-person meeting journey</span><h2>Options review · in room</h2></div><Label>Synthetic room · local prototype</Label></div>
    <p className="case-artifact-intro">Prepare the sample room, follow the conversation in place, then carry its decisions into the case plan.</p>
    <div className="case-inperson-stages" role="tablist" aria-label="In-person meeting stages">
      {IN_PERSON_JOURNEY.stages.map((item, index) => <button key={item} role="tab" type="button" aria-selected={stage === item} onClick={() => setStage(item)}><span>{index + 1}</span>{item}</button>)}
    </div>

    <div className={stage === "Prep" ? "case-inperson-audio is-hidden" : "case-inperson-audio"}><audio ref={audio} controls preload="metadata" aria-label="Synthetic in-person meeting audio" onTimeUpdate={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onSeeked={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))} onError={() => setMediaError(true)}><source src={IN_PERSON_JOURNEY.audio} type="audio/mp4" />The transcript remains available if audio cannot play.</audio>{mediaError && <p className="case-artifact-error" role="alert">The sample audio could not load. The transcript remains available.</p>}</div>

    {stage === "Prep" && <div className="case-inperson-prep" role="tabpanel" aria-label="Prep">
      <div className="case-inperson-prep-room">
        <img src={IN_PERSON_JOURNEY.roomImage} alt="Synthetic conference room with table, seats, display, and whiteboard" />
        <div><span className="cap-l">Sample room assignment</span><h3>{room.name}</h3><p>{room.seats} seats for {people.length} fictional participants. The U-shaped table leaves empty seats between them; the local fixture marks the listed equipment ready.</p><small>Representative synthetic room imagery, not a live view or verified booking.</small></div>
      </div>
      <div className="case-inperson-prep-grid">
        <div><span className="cap-l">Room readiness · fixture</span><h3>Equipment check</h3><ul>{["Display", "Camera", "Microphone", "Network"].map((check) => <li key={check}><Status sem={room.checks[check] === "ok" ? "done" : "priority"}>{room.checks[check] === "ok" ? "Ready" : "Needs attention"}</Status><span>{check}</span></li>)}</ul><small>All listed checks are ready in the local fixture. Confirm on site before the actual meeting; no live room check was made.</small></div>
        <div><span className="cap-l">People & seating</span><h3>Around the U-shaped table</h3><ul>{people.map((person, index) => <li key={person.id}><PersonPortrait name={person.name} src={person.portrait} size="xs" decorative /><span>{person.name} · {index === 0 ? "facilitator" : index === 1 ? "options" : "evidence"}</span></li>)}</ul><small>Illustrative placement with open chairs between the three fictional participants.</small></div>
        <div><span className="cap-l">Content sharing</span><h3>{IN_PERSON_JOURNEY.sharing}</h3><p>Put the options page on the room display and keep the brief outline available for notes.</p><button className="btn small" disabled={sharingStaged} onClick={() => setSharingStaged(true)}>{sharingStaged ? "Sharing staged locally" : "Stage sharing setup"}</button><small>{sharingStaged ? "Sample setup is ready in this browser session." : "Still to prepare: stage the sample content and confirm the fixture checks on site."}</small></div>
      </div>
      <div className="case-inperson-stage-next"><span>Prep is illustrative. Room assignment and equipment status come from local fixtures.</span><button className="btn small primary" onClick={() => setStage("In room")}>Enter sample room <Arrow /></button></div>
    </div>}

    {stage === "In room" && <div className="case-inperson-inroom" role="tabpanel" aria-label="In room">
      <div className="case-inperson-room" data-speaker={speaker} role="img" aria-label={`Illustrative room composition with Amara Nwosu, Jordan Lee, and Sam Okafor seated together; camera focus on ${speakerById[speaker].name}`}>
        <div className="case-inperson-camera">
          <img className="case-inperson-room-image" src={IN_PERSON_JOURNEY.sceneImage} alt="" />
        </div>
        <span className="case-inperson-room-tag">Illustrative composition · no meeting recorded</span>
        <span className="case-inperson-focus">Camera focus: {speakerById[speaker].name}</span>
      </div>
      <div className="case-inperson-speakers" aria-label="Seek to speaker">
        {MEETING_CUES.map((cue) => <button key={cue.id} className={activeCue === cue.id ? "active" : ""} onClick={() => seekCue(cue.id)}><PersonPortrait name={speakerById[cue.speaker].name} src={speakerById[cue.speaker].portrait} size="xs" decorative /><span>{speakerById[cue.speaker].name}<small>{timeLabel(cue.start)}</small></span></button>)}
      </div>
      <p className="case-inperson-media-note">The camera movement is a deterministic focus effect over one synthetic room image. The original synthetic voices play from local audio.</p>
      <div className="case-inperson-stage-next"><span>Review the cue-linked record and stage only local next steps.</span><button className="btn small primary" onClick={() => setStage("Takeaways")}>Review takeaways <Arrow /></button></div>
    </div>}

    {stage === "Takeaways" && <div className="case-inperson-takeaways" role="tabpanel" aria-label="Takeaways">
      <div className="case-artifact-subhead"><h3>Transcript</h3><span className="muted">Select a line to seek the local audio</span></div>
      <div className="case-artifact-cues">{MEETING_CUES.map((cue) => {
        const actionIndex = cue.text.indexOf(cue.actionText);
        return <article key={cue.id} className="case-artifact-cue" aria-current={activeCue === cue.id ? "true" : undefined}>
          <button className="case-artifact-cue-seek" onClick={() => seekCue(cue.id)} aria-label={`In-person seek to ${timeLabel(cue.start)} ${speakerById[cue.speaker].name}`}><span className="num">{timeLabel(cue.start)}</span><span><b>{speakerById[cue.speaker].name}</b><small>{cue.text.slice(0, actionIndex)}<mark>{cue.actionText}</mark>{cue.text.slice(actionIndex + cue.actionText.length)}</small></span></button>
          <button className="link case-artifact-cue-action" onClick={() => activateCueAction(cue)}>{actionIsStaged(cue) ? `View staged ${cue.action === "followUp" ? "invite" : "plan step"}` : cue.actionLabel} <Arrow /></button>
        </article>;
      })}</div>
      <div className="case-artifact-notes"><div className="case-artifact-subhead"><h3>Notes & takeaways</h3><span className="muted">Derived from the same synthetic lines</span></div><div className="case-artifact-note-grid">{MEETING_NOTES.map((note) => <div className="case-artifact-note" key={note.id}><span className="cap-l">{note.label}</span><p>{note.text}</p><button className="link" onClick={() => seekCue(note.cueIds[0])}>Source · {cueTime(note.cueIds[0])}</button></div>)}</div></div>
      <div className="case-artifact-actions"><div className="case-artifact-subhead"><h3>Next actions</h3><span className="muted">Local review only</span></div><div className="case-artifact-action-grid">
        <div className="case-artifact-action"><div><Status sem={followUpStaged ? "done" : "next"}>{followUpStaged ? "Staged locally" : "Ready to stage"}</Status><b>{MEETING_ACTIONS.followUp.title}</b><p>{MEETING_ACTIONS.followUp.detail}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.followUp.sourceCue)}>Source · {cueTime(MEETING_ACTIONS.followUp.sourceCue)}</button></div><button className="btn small" disabled={followUpStaged} onClick={onStageFollowUp}>{followUpStaged ? "Meeting draft staged" : "Stage meeting draft"}</button></div>
        <div className="case-artifact-action"><div><Status sem={caseStepStaged ? "done" : "next"}>{caseStepStaged ? "Added locally" : "Ready to add"}</Status><b>Case-plan next step</b><p>{MEETING_ACTIONS.caseStep.title}</p><button className="link" onClick={() => seekCue(MEETING_ACTIONS.caseStep.sourceCue)}>Source · {cueTime(MEETING_ACTIONS.caseStep.sourceCue)}</button></div><button className="btn small" disabled={caseStepStaged} onClick={onStageCaseStep}>{caseStepStaged ? "Step added to plan" : "Add to case plan"}</button></div>
      </div><p className="case-artifact-boundary">Actions update this browser session only. Nothing is sent, scheduled, saved to a provider, or added to a live report.</p></div>
    </div>}

  </section>;
}
