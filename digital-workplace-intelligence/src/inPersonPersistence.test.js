import assert from "node:assert/strict";
import test from "node:test";
import { assessInPersonAccess, createInPersonPersistence, IN_PERSON_RECORD_CONTRACT } from "./inPersonPersistence.js";

test("record contract scopes each table to workspace and case with indexed reads", () => {
  assert.deepEqual(Object.keys(IN_PERSON_RECORD_CONTRACT), ["workspaceCases", "meetingArtifacts", "stagedActions", "auditEvents"]);
  for (const table of Object.values(IN_PERSON_RECORD_CONTRACT)) {
    assert.ok(table.fields.includes("workspaceKey"));
    assert.ok(table.fields.includes("caseKey"));
    assert.deepEqual(table.indexes[0], ["workspaceKey", "caseKey"]);
  }
  assert.ok(IN_PERSON_RECORD_CONTRACT.workspaceCases.fields.includes("ownerSubject?"));
  assert.ok(IN_PERSON_RECORD_CONTRACT.meetingArtifacts.fields.includes("sourceKind"));
  assert.ok(IN_PERSON_RECORD_CONTRACT.auditEvents.fields.includes("actorSubject?"));
});

test("fixture mode is default, deterministic, local, and explicitly synthetic", () => {
  const adapter = createInPersonPersistence();
  const first = adapter.readContext();
  assert.deepEqual(adapter.readContext(), first);
  assert.equal(first.status, "fixture");
  assert.deepEqual(first.sideEffects, []);
  assert.deepEqual(first.provenance, { kind: "fixture", source: "project-meridian:committed-sample", synthetic: true, persisted: false });
  assert.equal(first.data.workspaceCase.title, "Project Meridian");
  assert.equal(first.data.workspaceCase.ownerSubject, null);
  assert.equal(first.data.meetingArtifact.mediaPath, "/assets/meeting/project-meridian-in-room-motion.mp4");
  assert.equal(first.data.meetingArtifact.sourceProvider, "heygen-video-1");
  assert.equal(first.data.meetingArtifact.providerGenerationId, "d9844f3963604d9ca0a8bcf94cb08f1f");
  assert.deepEqual(first.data.auditEvents, []);
  const action = adapter.stageAction({ actionKey: "follow-up", cueId: "c3" });
  assert.equal(action.data.status, "local-draft");
  assert.equal(action.data.auditEvent.status, "preview-only");
  assert.equal(action.provenance.persisted, false);
  assert.deepEqual(action.sideEffects, []);
  assert.deepEqual(adapter.readContext(), first);
  assert.equal(adapter.stageAction({ actionKey: "case-step", cueId: "c3" }).status, "not_found");
});

test("access policy distinguishes missing identity, absent membership, and trusted ownership", () => {
  const workspaceKey = "synthetic-workspace";
  assert.equal(assessInPersonAccess({ workspaceKey }).state, "unauthenticated");
  assert.equal(assessInPersonAccess({ workspaceKey, identity: { subject: "user-a" } }).state, "unauthorized");
  assert.equal(assessInPersonAccess({ workspaceKey, identity: { subject: "user-a" }, membership: { subject: "user-b", workspaceKey } }).state, "unauthorized");
  assert.deepEqual(assessInPersonAccess({ workspaceKey, identity: { subject: "user-a" }, membership: { subject: "user-a", workspaceKey } }), { state: "authenticated", subject: "user-a" });
});

test("Convex mode fails closed even with configuration and identity and makes no network call", () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = () => { calls += 1; throw new Error("network forbidden"); };
  try {
    assert.equal(createInPersonPersistence({ mode: "convex" }).readContext().status, "unconfigured");
    const configured = createInPersonPersistence({ mode: "convex", configured: true });
    assert.equal(configured.readContext().status, "unauthenticated");
    const identity = { subject: "user-a" };
    assert.equal(createInPersonPersistence({ mode: "convex", configured: true, identity }).stageAction({ actionKey: "follow-up", cueId: "c3" }).status, "unauthorized");
    const allowed = createInPersonPersistence({ mode: "convex", configured: true, identity, membership: { subject: "user-a", workspaceKey: "synthetic-workspace" } });
    for (const result of [allowed.readContext(), allowed.stageAction({ actionKey: "follow-up", cueId: "c3" })]) {
      assert.equal(result.status, "unconfigured");
      assert.equal(result.data, null);
      assert.deepEqual(result.sideEffects, []);
      assert.equal(result.provenance.persisted, false);
    }
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = previousFetch;
  }
  assert.throws(() => createInPersonPersistence({ mode: "unknown" }), TypeError);
});
