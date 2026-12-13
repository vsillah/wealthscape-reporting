# Joonta bounded pilot validation plan

Status: proposal for owner review. This plan turns the Joonta charter's open questions into a bounded learning sequence; it does not authorize live provider access, customer-data import, outbound communication, billing, or a production rollout.

## Decision to learn

Joonta's first test should focus on one handoff:

> Can a meeting owner move a reviewed decision record into a useful report handoff and the next owner without reconstructing the thread across several tools?

This is narrower than proving a complete workplace platform. It tests the product's core promise while keeping the source, review, and destination visible.

## Initial wedge hypothesis

| Role | Working hypothesis | What to validate |
| --- | --- | --- |
| Daily user | Meeting lead, engagement lead, or report owner on a small advisory or client-service team | The same person or a clearly identified pair owns the meeting-to-report handoff often enough to feel the burden. |
| Economic buyer | Practice lead, operations lead, or team leader accountable for delivery quality and turnaround | The buyer can name the cost of missed owners, delayed updates, or repeated context reconstruction. |
| Workflow | Recurring case or account meeting followed by a written client update | The handoff repeats, has a recognizable source record, and is not already solved by one authoritative system. |

These are hypotheses, not customer facts. Do not use BCG employees, BCG portfolio language, or the Project Meridian fixture as demand evidence.

## Validation sequence

### 1. Synthetic walkthrough

Use the current Joonta fixture with at least five people who resemble the hypothesized daily user. Ask each person to complete Prepare → Meet → Report → Next, then record:

- where they lose context or question the source;
- whether they can identify the next owner and due point;
- whether the sample report handoff feels reviewable rather than automatic;
- what they expected to happen that Joonta deliberately does not do.

Use the deployed synthetic route only. Record observations without collecting customer records or treating demo behavior as product validation.

**Exit signal:** the owner selects one workflow to carry into discovery and rewrites the problem statement using observed failures. If the flow is consistently understood and no meaningful burden is reported, revise the wedge before connecting anything.

### 2. Workflow discovery

With permission, observe at least three complete meeting-to-report handoffs in the target workflow. Keep the real content outside Joonta during this phase. Capture only a structured observation record:

- systems touched and the handoff order;
- meeting end to approved-report elapsed time;
- who reviews and approves the report;
- missing, duplicated, or unclear owners;
- correction or rework points;
- data-access, consent, retention, and export constraints.

Do not copy meeting notes, attendee data, recordings, transcripts, attachments, or customer identifiers into the prototype.

**Exit signal:** confirm a repeatable daily user, buyer, baseline workflow, and first approved data path. Otherwise return to the wedge hypothesis.

### 3. Bounded pilot design

The proposed first pilot path is deliberately read-only:

1. User selects one case or account and one meeting source.
2. Joonta reads only the approved event or meeting artifact needed for that case.
3. Joonta normalizes the source into the Case Thread with provider and timestamp provenance.
4. A named human reviews and corrects the meeting record and report handoff.
5. Joonta stages the next action for review; it does not send an invitation, update a calendar, publish a report, or edit a client system.

The first live provider should be chosen only after discovery. Compare Google Calendar, Microsoft 365/Outlook, Zoom, Teams, and a transcription source against the observed workflow rather than selecting by brand familiarity.

**Exit signal:** owner approval names the provider, tenant, fields, reviewers, retention period, rollback path, and success measures. No provider activation follows from this document alone.

## Provider selection scorecard

Score each candidate from 0 to 2 using evidence from discovery. A score is a decision aid, not a claim about current provider capability.

| Criterion | Question | Weight |
| --- | --- | ---: |
| Workflow fit | Does it contain the source context needed for the first handoff? | 3 |
| Permission clarity | Can a user or tenant admin grant the narrowest useful read scope? | 3 |
| Provenance | Can Joonta retain source identity, timestamps, and a stable reference? | 3 |
| Reversibility | Can access be revoked without leaving an outbound change behind? | 2 |
| Reliability | Are delivery, retry, and missing-artifact states observable? | 2 |
| Review fit | Can a human inspect and correct before any downstream action? | 3 |
| Operating cost | Is expected usage affordable at the proposed volume? | 2 |

The first provider is not selected until the scorecard is backed by a real workflow observation and an owner decision.

## Data, consent, and review boundary

**Proposed minimum input:** one selected event or meeting artifact, its source reference, participants only when required for the approved handoff, timestamps, and the case identifier. Exclude whole mailboxes, unrelated calendars, continuous background sync, broad contact imports, and model-training reuse.

**Proposed review roles:** one case owner reviews the normalized meeting record; one named approver reviews the report handoff; the approver may reject, correct, or delete the staged result. No outbound action is automatic.

**Retention proposal for owner decision:** keep the pilot working artifact for 30 days, retain only the minimum audit trace for 90 days, and provide user-controlled deletion. These are proposed defaults, not an authorization to persist customer data.

**Failure behavior:** missing permission, revoked access, provider timeout, duplicate event, transcript mismatch, or uncertain provenance must produce a visible blocked state with a recovery instruction. Joonta must not guess, silently retry a write, or present an unverified result as complete.

## Measures and decision rule

Record a baseline during workflow discovery before setting numeric improvement targets. Measure the same workflow before and during the pilot:

1. Time from meeting end to approved report handoff.
2. Completeness of action, owner, and due-point capture.
3. Correction rate after human review.
4. User ability to trace a report point back to its source.
5. Added burden: setup time, review time, failure recovery, and operating cost.

Advance only if the pilot shows a meaningful improvement over the observed baseline without unacceptable trust, privacy, or review burden. Revise or stop if the main effect is another place to reconcile context.

## Hard stops

Pause the pilot before activation if any of these occur:

- no named daily user, buyer, data owner, and human approver;
- consent or tenant permission is ambiguous;
- the provider cannot supply the minimum approved read scope;
- source identity or timestamps cannot be preserved;
- tenant isolation or ownership checks are unproven;
- a report, invite, calendar event, or case update would be sent or changed without explicit review;
- retention, deletion, audit, or rollback is undefined;
- a missing or conflicting source would be represented as fact;
- observed improvement is not distinguishable from added review work or cost.

## Owner decisions required

Before a live pilot design is accepted, the owner must record:

1. First segment, daily user, buyer, and data owner.
2. First handoff and baseline measurement method.
3. Provider and exact read fields, or a decision to stay fixture-only.
4. Consent, tenant scope, retention, deletion, and audit rules.
5. Named reviewers, rollback path, and success thresholds.

Until those decisions are approved, Joonta remains a synthetic, fixture-backed product prototype.
