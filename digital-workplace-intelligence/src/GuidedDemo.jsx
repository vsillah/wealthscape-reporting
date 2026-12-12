import React, { useEffect, useRef, useState } from 'react'
import { RELATIONSHIP_CONTEXT, TOOLS } from './data.js'
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, cueAtTime } from './meetingArtifact.js'
import { DEMO_STAGES } from './guidedDemo.js'
import { Arrow, Icon, JoontaBrand } from './ui.jsx'

const room = TOOLS.rooms.list.find((item) => RELATIONSHIP_CONTEXT.nextMeeting.detail.includes(item.name))
const cueLabel = (seconds) => `0:${String(seconds).padStart(2, '0')}`

export default function GuidedDemo({ index, skipped, onBack, onNext, onSkip, onExit, onOpenWorkspace, onEnter, onReplay }) {
  const stage = DEMO_STAGES[index]
  const heading = useRef(null)
  const video = useRef(null)
  const [activeCue, setActiveCue] = useState(MEETING_CUES[0].id)

  useEffect(() => { heading.current?.focus() }, [index])
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onExit() }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onExit])
  const seekCue = (cue) => { if (video.current) video.current.currentTime = cue.start; setActiveCue(cue.id) }

  return <div className="ws guided-demo">
    <header className="demo-head">
      <div className="demo-identity"><JoontaBrand treatment="lockup" /><span>Guided demo · synthetic case</span></div>
      <button className="btn small" onClick={onExit}>Exit demo</button>
    </header>

    <nav className="demo-progress" aria-label="Guided demo progress">
      {DEMO_STAGES.map((item, position) => <div key={item.id} className={position === index ? 'current' : position < index ? 'visited' : ''} aria-current={position === index ? 'step' : undefined}>
        <span className="demo-progress-icon"><Icon k={item.icon} size={16} /></span><span>{item.label}</span><small>{position + 1} / {DEMO_STAGES.length}</small>
      </div>)}
    </nav>

    {stage ? <>
      <div className="demo-title-row"><div><p className="crumb">{String(index + 1).padStart(2, '0')} · {stage.label}</p><h1 ref={heading} tabIndex={-1}>{[
        'Check the room before the case conversation.',
        'Hear the decision in its source meeting.',
        'Carry the decision into the brief.',
        'Keep the next commitment in view.',
      ][index]}</h1></div><span className="demo-fixture">Project Meridian · sample thread</span></div>
      <section className="demo-scene" aria-label={`${stage.label} sample state`}>
        {index === 0 && <>
          <div className="demo-visual"><img src={room.image} alt={`Synthetic illustration of ${room.name}`} /><span className="demo-image-caption"><Icon k="seats" size={15} />{room.name} · {room.seats} seats</span></div>
          <div className="demo-state"><span className="cap-l"><Icon k="setup" size={14} />Room and case readiness</span><h2>{RELATIONSHIP_CONTEXT.nextMeeting.readiness}</h2><p>{RELATIONSHIP_CONTEXT.account} has an upcoming {RELATIONSHIP_CONTEXT.nextMeeting.title.toLowerCase()} at {RELATIONSHIP_CONTEXT.nextMeeting.date}. The room fixture flags a microphone issue before the meeting starts.</p><div className="demo-signal"><b>Check before the room fills</b><span>{room.note}</span></div><div className="demo-signal"><b>Carry in the case context</b><span>{RELATIONSHIP_CONTEXT.takeaways[0]}</span></div></div>
        </>}
        {index === 1 && <>
          <div className="demo-visual demo-video"><video ref={video} controls playsInline preload="metadata" poster={IN_PERSON_JOURNEY.sceneImage} aria-label="Synthetic Project Meridian in-person meeting video" onTimeUpdate={(event) => setActiveCue(cueAtTime(event.currentTarget.currentTime))}><source src={IN_PERSON_JOURNEY.video} type="video/mp4" />The transcript remains available below.</video><span className="demo-image-caption"><Icon k="sample" size={15} />Synthetic meeting clip · no live recording</span></div>
          <div className="demo-state"><span className="cap-l"><Icon k="transcript" size={14} />Source-linked transcript</span><h2>Options review · in room</h2><p>Three sample lines connect the conversation to the brief and a follow-up. Select a line to seek the local clip.</p><div className="demo-cues">{MEETING_CUES.map((cue) => <button key={cue.id} className={activeCue === cue.id ? 'active' : ''} aria-pressed={activeCue === cue.id} onClick={() => seekCue(cue)}><small>{cueLabel(cue.start)}</small><span>{cue.text}</span></button>)}</div></div>
        </>}
        {index === 2 && <>
          <div className="demo-visual demo-paper"><span className="cap-l"><Icon k="transcript" size={14} />From the meeting record</span><h2>{RELATIONSHIP_CONTEXT.meeting.title}</h2><p>“{RELATIONSHIP_CONTEXT.meeting.excerpt}”</p><div className="demo-paper-foot"><span>{RELATIONSHIP_CONTEXT.meeting.decisions}</span><span>{RELATIONSHIP_CONTEXT.meeting.source}</span></div></div>
          <div className="demo-state"><span className="cap-l"><Icon k="handoff" size={14} />Decision brief input</span><h2>One action stays attached to its source.</h2><div className="demo-signal"><b>{MEETING_NOTES[0].label}</b><span>{MEETING_NOTES[0].text}</span></div><div className="demo-signal"><b>{MEETING_NOTES[1].label}</b><span>{MEETING_NOTES[1].text}</span></div><div className="demo-action"><small>Highlighted action · ready to stage locally</small><b>{MEETING_ACTIONS.caseStep.title}</b><span>{MEETING_ACTIONS.caseStep.detail}</span></div></div>
        </>}
        {index === 3 && <>
          <div className="demo-visual demo-next-visual"><span className="cap-l"><Icon k="date" size={14} />Next meeting</span><strong>{RELATIONSHIP_CONTEXT.nextMeeting.date}</strong><h2>{RELATIONSHIP_CONTEXT.nextMeeting.title}</h2><p>{RELATIONSHIP_CONTEXT.nextMeeting.detail}</p><div className="demo-next-path"><span>Meeting</span><Arrow /><span>Decision</span><Arrow /><span>Case plan</span><Arrow /><span>Next meeting</span></div></div>
          <div className="demo-state"><span className="cap-l"><Icon k="next" size={14} />Case follow-through</span><h2>Open work has a next owner and moment.</h2><div className="demo-signal"><b>Case-plan next step</b><span>{MEETING_ACTIONS.caseStep.title}</span></div><div className="demo-signal"><b>Follow-up draft</b><span>{MEETING_ACTIONS.followUp.detail}</span></div><p className="demo-boundary">These are synthetic, review-only fixtures. The demo does not send an invite, change a report, or write to a provider.</p></div>
        </>}
      </section>
      <div className="demo-open"><span><b>See the actual workspace</b><small>{stage.destination} · same sample thread</small></span><button className="btn" onClick={onOpenWorkspace}>Open in workspace <Arrow /></button></div>
      <footer className="demo-controls"><span>Step {index + 1} of {DEMO_STAGES.length}</span><div><button className="btn" onClick={onBack} disabled={index === 0}>Back</button><button className="btn primary" onClick={onNext}>{index === DEMO_STAGES.length - 1 ? 'Finish demo' : 'Next'} <Arrow /></button><button className="link" onClick={onSkip}>Skip demo</button></div></footer>
    </> : <section className="demo-complete" aria-labelledby="demo-complete-title"><span className="demo-complete-icon"><Icon k={skipped ? 'next' : 'done'} size={28} /></span><p className="crumb">{skipped ? 'Guided demo skipped' : 'Guided demo complete'}</p><h1 id="demo-complete-title" ref={heading} tabIndex={-1}>{skipped ? 'Your sample day is ready.' : 'One case thread, carried forward.'}</h1><p>{skipped ? 'Explore the sample workspace now, or replay the four-stage path whenever you want to see how room readiness, the meeting record, a decision-brief input, and the next commitment connect.' : 'You saw how room readiness, a source-linked meeting, a decision-brief input, and the next case commitment connect in Joonta.'} This was a synthetic walkthrough; no live meeting, report, invite, or organization data changed.</p><div className="demo-complete-actions"><button className="btn primary" onClick={onEnter}>Explore the workspace <Arrow /></button><button className="btn" onClick={onReplay}>Replay demo</button></div></section>}
  </div>
}
