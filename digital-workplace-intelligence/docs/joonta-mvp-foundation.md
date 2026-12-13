# Joonta MVP foundation

Status: internal product-foundation note for the AmaduTown-owned Joonta prototype. This increment defines read-only contracts and a normalized fixture shape; it does not activate a provider, import customer data, or authorize a pilot.

## Tenant and ownership boundary

The existing Convex schema uses `workspaces` as the tenant boundary and `cases` as the canonical Case Thread record. Both rows carry `ownerId`; `convex/ownership.ts` checks the authenticated user against the case and workspace before persisted reads or staged local actions. A future pilot must preserve that check and add its approved tenant and role model before provider data is introduced.

## Normalized Case Thread

`src/joontaReadContracts.js` exposes `normalizeCaseThread()` with the four product stages:

1. `prepare`: case context and meeting readiness.
2. `meet`: meeting record and source-linked notes.
3. `report`: approved decisions and report inputs.
4. `next`: visible owner and follow-up point.

The fixture is based on the existing Project Meridian case plan, meeting artifact cues, and relationship context. Every read result carries explicit fixture provenance and `synthetic: true`.

## Read-only adapter contract

`createJoontaReadAdapters()` exposes provider-neutral reads:

- `calendar.listEvents({ caseName })`
- `meeting.getMeeting({ caseName })`
- `transcript.getTranscript({ caseName })`

The default is deterministic fixture mode. Unknown fixture cases return `not_found`; they do not invent records. `mode: "live"` is deliberately `unconfigured`, performs no credential discovery, makes no network request, and returns an empty side-effect list. There are no calendar, meeting, transcript, report, or outbound-message writes in this increment.

## Pilot gate

Before any live adapter is implemented, approve a separate pilot design covering customer consent, provider permissions, tenant isolation, data scope, retention, webhook verification, retries, audit events, human review, rollback, and the first measurable workflow outcome. The production Joonta route remains fixture-backed until that gate is separately approved.

See the [bounded pilot validation plan](joonta-pilot-validation-plan.md) for the proposal-only decision sequence and provider scorecard.
