# In-person provider adapter contracts

`src/inPersonProviderAdapters.js` defines the first provider boundary for the Project Meridian in-person journey. It is intentionally separate from the current React state handlers. The existing UI and checked-in media continue to work exactly as before; no adapter result is treated as a real booking, invitation, provider link, transcript ingestion, or report write.

| Adapter | Method | Fixture output | Live boundary |
| --- | --- | --- | --- |
| Room | `getReadiness({ roomId, participantIds })` | London 4C capacity and sample checks; `bookingId: null`, `verifiedLive: false` | No availability or device service call |
| Calendar | `stageInvitation({ caseName, cueId })` | Project Meridian follow-up draft; `sent: false`, `invitationId: null` | No event or invitation write |
| Meeting | `assignLink({ caseName })` | In-person room context; `joinUrl: null`, `assigned: false` | No Zoom, Teams, or other link creation |
| Transcript | `ingest({ caseName })` | Committed cues and derived notes; `ingestedLive: false` | No recording or transcript service call |
| Handoff | `stageNextStep({ caseName, cueId })` | Local case-plan target; `written: false`, `reportId: null` | No case or report write |

Every method returns `{ status, data, provenance, sideEffects }`. Fixture success is `status: "ready"` with `provenance.kind: "fixture"` and `synthetic: true`; unknown fixture input returns `not_found` with `data: null`. `createInPersonAdapters({ mode: "live" })` preserves the method signatures but always returns `unconfigured`, `data: null`, and `provenance.kind: "none"`. `sideEffects` is always an empty array. There is no credential lookup, environment variable, network request, persistence, or provider activation in this slice.

Before a live implementation, define identity and permission checks, private-data scope, provider-specific error handling, idempotency, review/approval for writes, and audit provenance. Replace the adapters and wire them to the UI only in a separately reviewed integration slice.
