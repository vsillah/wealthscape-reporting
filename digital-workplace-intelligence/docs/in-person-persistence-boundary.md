# In-person identity and persistence boundary

`src/inPersonPersistence.js` remains the fixture-first contract. Phase 3 adds a separate Convex development foundation without connecting the meeting journey, provider adapters, or local staged actions to live persistence. The committed London 4C and Project Meridian fixtures and media remain unchanged.

`convex/schema.ts` models Auth users, workspaces, cases, meeting artifacts with source provenance, staged actions, and audit events. Shared records carry workspace and case IDs with indexes. The source contract still uses fixture keys and does not claim that any fixture was imported or persisted.

Convex Auth owns username, passkey, and session state through its components. `convex/users.ts` contains only an internal user-creation callback. `convex/ownership.ts` checks Auth identity and both case and workspace ownership server-side for any future case-scoped function. No public meeting, provider, or persistence function is exposed. `assessInPersonAccess` in the source contract still distinguishes `unauthenticated`, `unauthorized`, and `authenticated`; browser-supplied values remain insufficient proof of access.

`createInPersonPersistence()` still defaults to deterministic fixture data. A local action yields a preview-only audit event in its return value and leaves stored fixture context unchanged. Its Convex adapter remains fail-closed, including for an authenticated request. Every result has explicit provenance and an empty `sideEffects` array.

The Vite client remains in fixture mode by default, even when a development URL is present. `?inPersonAuth=convex` explicitly mounts the Auth boundary only when a valid Convex URL is configured; otherwise it renders an `unconfigured` state. The opt-in boundary distinguishes loading, signed-out, and authenticated states. An authenticated session still sees the existing fixture journey and cannot persist meeting data or invoke a provider. This phase does not add a sign-in form or claim browser-tested passkey enrollment.

The separate development project is `vambah-sillah/digital-workplace-intelligence`, with development deployment `calculating-bulldog-178` at `https://calculating-bulldog-178.convex.cloud`. The local `.env.local` configuration is ignored by Git. This phase made no production, domain, provider-credential, Vercel, customer-data, or frontend deployment change. A later authorized phase must define and test actual reads/writes before activating persistence.
