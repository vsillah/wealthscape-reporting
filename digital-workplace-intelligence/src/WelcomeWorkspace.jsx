import React, { useEffect, useRef, useState } from 'react'
import { GROUPS } from './data.js'
import { Arrow, CalendarDate, Icon, JoontaBrand, JOONTA_TAGLINE } from './ui.jsx'
import { validateWalkthroughDraft } from './welcomeGate.js'
import WorkPatternHelp from './WorkPatternHelp.jsx'

const PATH = [
  { label: 'Prepare', detail: 'One case thread, one plan', icon: 'plan', view: 'caseplan' },
  { label: 'Ready the room', detail: 'Check the space and tools', icon: 'setup', view: 'rooms' },
  { label: 'Meet', detail: 'Carry the transcript forward', icon: 'transcript', view: 'rooms' },
  { label: 'Decide & report', detail: 'Turn discussion into a handoff', icon: 'handoff', view: 'handoff' },
  { label: 'Follow through', detail: 'Bring open work into the next day', icon: 'next', view: 'today' },
]
const READINESS = { exploring: 'Exploring the workflow', pilot: 'Interested in a pilot', planning: 'Planning a team rollout' }
const emptyDraft = () => ({ email: '', context: '', useCase: '', readiness: '', consent: false })

export default function WelcomeWorkspace({ group, setGroup, onEnter, onSkip, onNavigate, onDemo, initialPanel = 'welcome' }) {
  const [panel, setPanel] = useState(initialPanel)
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState(emptyDraft)
  const [error, setError] = useState(null)
  const headingRef = useRef(null)
  const summaryRef = useRef(null)
  const fields = useRef({})

  useEffect(() => { setPanel(initialPanel); setError(null) }, [initialPanel])
  useEffect(() => { (panel === 'review' ? summaryRef : headingRef).current?.focus() }, [panel])
  const update = (field, value) => { setDraft((previous) => ({ ...previous, [field]: value })); if (error?.[0] === field) setError(null) }
  const preview = (event) => {
    event.preventDefault()
    const nextError = validateWalkthroughDraft(draft, GROUPS.map((item) => item.id))
    if (nextError) { setError(nextError); fields.current[nextError[0]]?.focus(); return }
    setError(null)
    setPanel('review')
  }
  const openRequest = () => { setPanel('request'); setExpanded(false) }

  return <div className="ws welcome-workspace">
    <header className="welcome-head">
      <div className="welcome-identity"><div className="welcome-brand-lockup"><JoontaBrand treatment="lockup" /><span className="welcome-brand-subtitle">{JOONTA_TAGLINE}</span></div><span>An AmaduTown product</span></div>
      <button className="btn small" onClick={onSkip}>Skip welcome</button>
    </header>

    {panel === 'welcome' && <>
      <section className="welcome-intro" aria-labelledby="welcome-title">
        <div>
          <p className="crumb">Your connected workday</p>
          <h1 id="welcome-title" ref={headingRef} tabIndex={-1}>Keep the work around a meeting together.</h1>
          <p>Start with your case. Prepare for the meeting, review what was decided, carry the approved points into a report, and see who owns the next action. Joonta keeps that thread in view.</p>
          <div className="welcome-actions">
            <button className="btn primary" onClick={onEnter}>Start with a sample day <Arrow /></button>
            <button className="btn" onClick={onDemo}>Take a guided demo <Arrow /></button>
            <button className="btn" aria-expanded={expanded} aria-controls="welcome-lifecycle" onClick={() => setExpanded((value) => !value)}>Explore the workflow</button>
          </div>
        </div>
        <div className="welcome-current" aria-label="Sample day preview">
          <div className="welcome-current-top"><CalendarDate /><span><b>Today</b><small>One thread, carried forward</small></span></div>
          <div className="welcome-current-track"><span>Prepare</span><span>Meet</span><span>Report</span><span>Next</span></div>
          <p>See what is ready, what needs attention, and what belongs in the next report. This sample day uses invented work.</p>
        </div>
      </section>

      <section className="welcome-steps" aria-label="Get started in three steps">
        <div><div className="welcome-step-heading"><span className="welcome-step-n">01</span><span className="welcome-step-icon"><Icon k="date" size={16} /></span></div><h2>See the connected workday</h2><p>Today points to the work before, during, and after a meeting.</p></div>
        <div><div className="welcome-step-heading"><span className="welcome-step-n">02</span><span className="welcome-step-icon"><Icon k="seats" size={16} /></span></div><h2>Choose your work pattern</h2><p>Pick the sample view closest to your role. You can switch it later.</p><label htmlFor="welcome-group">Work pattern</label><div className="work-pattern-field"><select id="welcome-group" value={group} aria-describedby="welcome-group-description" onChange={(event) => setGroup(event.target.value)}>{GROUPS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><WorkPatternHelp /></div><small id="welcome-group-description" className="work-pattern-description">{GROUPS.find((item) => item.id === group)?.optionDescription}</small></div>
        <div><div className="welcome-step-heading"><span className="welcome-step-n">03</span><span className="welcome-step-icon"><Icon k="do" size={16} /></span></div><h2>Enter a sample day</h2><p>Open a scripted day and follow its next action through the workspace.</p></div>
      </section>

      {expanded && <section id="welcome-lifecycle" className="welcome-lifecycle" aria-label="Meeting lifecycle">
        <div className="sec-head"><h2>One thread, from first plan to next meeting</h2><span className="muted">Select a stage to see its sample workspace</span></div>
        <ol>{PATH.map((item, index) => <li key={item.label}><button onClick={() => onNavigate(item.view)}><span className="welcome-path-icon"><Icon k={item.icon} size={18} /></span><small>{String(index + 1).padStart(2, '0')}</small><b>{item.label}</b><span>{item.detail}</span><Arrow /></button></li>)}</ol>
      </section>}
      <div className="welcome-interest"><div><b>Want to see this with your own team’s workflow?</b><p>The walkthrough request is a preview in this build.</p></div><button className="btn" onClick={openRequest}>Request a walkthrough <Arrow /></button></div>
    </>}

    {panel === 'request' && <section className="welcome-request" aria-labelledby="request-title">
      <div className="welcome-request-context"><p className="crumb">Walkthrough preview</p><h1 id="request-title" ref={headingRef} tabIndex={-1}>Bring your workday into view.</h1><p>Tell us which meeting or case handoff you would want to trace. You can review the request here; this prototype has no submission channel.</p><div className="welcome-mini-path">Prepare <Arrow /> Meet <Arrow /> Report <Arrow /> Follow up</div></div>
      <form noValidate onSubmit={preview} className="welcome-form" aria-label="Walkthrough request preview">
        <p className="welcome-form-note"><b>Preview only.</b> Nothing entered here is sent, saved, or used to contact you.</p>
        <label htmlFor="walk-email">Work email</label><input id="walk-email" ref={(node) => { fields.current.email = node }} type="email" inputMode="email" autoComplete="off" maxLength={254} value={draft.email} aria-invalid={error?.[0] === 'email'} aria-describedby={error?.[0] === 'email' ? 'walk-error' : undefined} onChange={(event) => update('email', event.target.value)} />
        <label htmlFor="walk-context">Work context</label><div className="work-pattern-field"><select id="walk-context" ref={(node) => { fields.current.context = node }} value={draft.context} aria-invalid={error?.[0] === 'context'} aria-describedby={error?.[0] === 'context' ? 'walk-error' : draft.context ? 'walk-context-description' : undefined} onChange={(event) => update('context', event.target.value)}><option value="">Choose a work pattern</option>{GROUPS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><WorkPatternHelp /></div>{draft.context && <small id="walk-context-description" className="work-pattern-description">{GROUPS.find((item) => item.id === draft.context)?.optionDescription}</small>}
        <label htmlFor="walk-usecase">Primary use case</label><textarea id="walk-usecase" ref={(node) => { fields.current.useCase = node }} rows={3} maxLength={240} value={draft.useCase} aria-invalid={error?.[0] === 'useCase'} aria-describedby={error?.[0] === 'useCase' ? 'walk-error' : undefined} placeholder="For example: carry decisions from a case meeting into the next plan" onChange={(event) => update('useCase', event.target.value)} />
        <label htmlFor="walk-readiness">Interest and readiness</label><select id="walk-readiness" ref={(node) => { fields.current.readiness = node }} value={draft.readiness} aria-invalid={error?.[0] === 'readiness'} aria-describedby={error?.[0] === 'readiness' ? 'walk-error' : undefined} onChange={(event) => update('readiness', event.target.value)}><option value="">Choose one</option>{Object.entries(READINESS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <label className="welcome-consent"><input ref={(node) => { fields.current.consent = node }} type="checkbox" checked={draft.consent} aria-invalid={error?.[0] === 'consent'} aria-describedby={error?.[0] === 'consent' ? 'walk-error' : undefined} onChange={(event) => update('consent', event.target.checked)} /><span>I would agree to future contact about a Joonta walkthrough if a submission channel is approved.</span></label>
        {error && <p id="walk-error" className="welcome-error" role="alert">{error[1]}</p>}
        <div className="welcome-form-actions"><button className="btn primary" type="submit">Preview request — nothing sent</button><button className="btn" type="button" onClick={() => { setDraft(emptyDraft()); setError(null); fields.current.email?.focus() }}>Clear draft</button><button className="link" type="button" onClick={() => setPanel('welcome')}>Back to welcome</button></div>
      </form>
    </section>}

    {panel === 'review' && <section className="welcome-review" ref={summaryRef} tabIndex={-1} aria-labelledby="review-title">
      <p className="crumb">Review only</p><h1 id="review-title">Preview request — nothing sent</h1>
      <p>These details exist only on this page. Closing or refreshing it clears the draft. There is no submit action in this prototype.</p>
      <dl><dt>Work email</dt><dd>{draft.email.trim()}</dd><dt>Work context</dt><dd>{GROUPS.find((item) => item.id === draft.context)?.name}</dd><dt>Primary use case</dt><dd>{draft.useCase.trim()}</dd><dt>Readiness</dt><dd>{READINESS[draft.readiness]}</dd><dt>Future contact consent</dt><dd>Yes, if a submission channel is approved</dd></dl>
      <div className="welcome-form-actions"><button className="btn" onClick={() => setPanel('request')}>Edit preview</button><button className="btn" onClick={() => { setDraft(emptyDraft()); setPanel('welcome') }}>Discard draft</button><button className="btn primary" onClick={onEnter}>Explore the sample day <Arrow /></button></div>
      <p className="welcome-review-next">Next step: a separate reviewed integration would be needed before any request could be sent or stored.</p>
    </section>}
  </div>
}
