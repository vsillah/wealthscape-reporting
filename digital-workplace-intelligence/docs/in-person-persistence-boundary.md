# In-person identity and persistence boundary

`src/inPersonPersistence.js` is a source-level contract for a later Convex integration. This app has no Convex dependency, deployment, auth configuration, generated API, or existing `convex/` directory. This slice adds none of those. The current React journey and provider adapters remain fixture-only and are not wired to persistence.

The contract lists four narrow record families: workspace/case context, meeting artifacts with source provenance, staged actions, and audit events. Each is scoped by `workspaceKey` and `caseKey`, with corresponding proposed indexes. Optional subject and provider fields allow a later schema migration without inventing user records today. The artifact fixture points to the committed in-person MP4 and its documented HeyGen generation ID; it does not claim the artifact was persisted.

`assessInPersonAccess` distinguishes `unauthenticated`, `unauthorized`, and `authenticated`. Its identity and membership arguments must come from trusted backend auth and indexed membership reads when implemented; browser-supplied values are not proof of access. This slice creates no session or user table.

`createInPersonPersistence()` defaults to deterministic fixture data. A local action yields a preview-only audit event in its return value and leaves stored fixture context unchanged. Convex mode returns `unconfigured` without configuration; with configuration it reports missing identity or membership; even an authenticated request remains `unconfigured` because no live adapter exists. Every result has explicit provenance and an empty `sideEffects` array. There are no network calls or writes.

A later, separately authorized slice must add `convex/schema.ts` with `defineSchema`, `defineTable`, validators and indexes, configure an approved auth provider, implement object-form functions with argument and return validators, and verify identity and ownership server-side before exposing reads or writes. No Convex typecheck or deployment can run from this contract-only app without adding the dependency and configuration.
