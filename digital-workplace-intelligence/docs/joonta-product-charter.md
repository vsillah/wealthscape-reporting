# Joonta product charter

Status: independent product direction for AmaduTown. The deployed Joonta site is a synthetic prototype. This charter sets a direction for learning; it does not claim customer validation or authorize a live rollout.

## Promise

**Joonta, an AmaduTown product.** Your workday. Connected.

Joonta keeps the work around a meeting in one case thread. A person can see what needs preparation, whether the room and tools are ready, what was discussed, which decisions were made, what belongs in the report, and who owns the next step. The aim is less reconstruction between meetings and a clearer handoff to the next person.

## Problem and first customer hypothesis

**Problem hypothesis:** Teams lose context when meeting preparation, room checks, notes, decisions, reports, and follow-up live in separate places. People spend time rebuilding the story and may miss an owner or a commitment. This is a proposed problem, not a measured Joonta customer finding.

**Initial wedge hypothesis:** Start with small advisory or client-service teams that run recurring case or account meetings and produce a written client update afterward. The current Project Meridian fixture resembles this work. The first buyer, user roles, budget owner, sector, and willingness to pay remain unvalidated. Do not present BCG employees or BCG's Digital Workplace portfolio as the target market.

## The product thread

| Stage | User's job | Joonta's intended handoff |
| --- | --- | --- |
| Prepare | Gather the case context, agenda, people, room, and meeting options. | A plan with readiness gaps visible before the meeting. |
| Meet | Follow the conversation and capture source-linked notes and decisions. | A reviewable meeting record with provenance. |
| Report | Turn approved decisions and actions into a report draft. | A human-reviewed update with owners and source links. |
| Next | Carry open commitments into the next plan and meeting. | A visible next action, owner, and due point. |

The current interface demonstrates parts of this loop with scripted data and local staging. A drafted invitation, room check, transcript, report, or follow-up is not a real provider action or verified business record.

## Product and case-study boundary

The primary Joonta experience should explain the user's meeting-to-report workflow in customer-neutral language. The original BCG work sample is a separate case-study and evidence narrative: it can explain the outside-in research method, cited public BCG material, assumptions, and limits. It does not define Joonta's owner, customer, product claims, or default navigation. See [the copy and provenance inventory](joonta-copy-provenance-boundary.md) for current locations and proposed destinations. That inventory records existing copy; moving it requires a separately reviewed product change.

## Fixture and provider rules

- The default route stays fixture-backed in development and production. Project Meridian, people, room state, meeting media, decisions, and report cues are synthetic or illustrative and retain visible provenance labels.
- Local staging is a preview. Do not describe it as a sent invitation, booked room, ingested transcript, generated live report, persisted customer record, or completed provider action.
- The existing Convex Auth path is explicit opt-in and holds synthetic records only. It does not turn on calendar, room, meeting, transcript, or report providers. Missing configuration fails closed. Keep identity, ownership, and source provenance checks at any later persistence boundary.
- Any live provider or customer-data pilot needs a separate approved design for consent, data scope, access control, retention, error and retry behavior, audit trail, and human review before a write or external communication.
- Keep the current deployment, domain, and default fixture behavior in place while this charter is reviewed.

## Learning sequence

The measures below are **proposed pilot gates**, not observed performance or commitments to a customer.

| Phase | What to do | Measurable learning goal | Exit gate |
| --- | --- | --- | --- |
| 1. Synthetic walkthrough | Use the existing fixture to trace Prepare → Meet → Report → Next with prospective users. | At least 5 people in the hypothesized wedge complete the flow; record where each loses context, misunderstands provenance, or cannot find the next owner. | Owner selects one workflow and revises the problem statement from observed failures. |
| 2. Workflow discovery | Observe real meeting-to-report work with permission, without importing its content into Joonta. | Map at least 3 complete handoffs; record tools used, time from meeting end to approved report, and missed or unclear actions. | Confirm a repeatable user role, buyer, and baseline; otherwise revise the wedge. |
| 3. Bounded pilot design | Specify one approved data path, review step, and rollback before any live connection. | For the proposed pilot, define source ownership, permission, retention, write approval, and a measurable comparison against the phase 2 baseline. | Explicit owner approval for pilot scope and provider activation; no activation follows from this charter. |
| 4. Pilot and rollout decision | If separately authorized, test the approved workflow with a small team. | Measure report turnaround, action-owner completeness, correction rate, and user trust in source links against the recorded baseline. | Owner decides to expand, revise, or stop based on observed results and operating cost. |

## Owner decisions still open

1. Who is the first customer segment, daily user, and budget owner? Is advisory work the right wedge?
2. Which handoff is first: meeting preparation, decision capture, report review, or follow-through?
3. What information may a pilot process, who approves a report or outbound action, and how long is each record kept?
4. Which provider, if any, is worth integrating first, and what would make its failure safe and visible?
5. What result and operating cost would justify a wider rollout?

Until those decisions are made and tested, Joonta remains a synthetic product prototype under AmaduTown.
