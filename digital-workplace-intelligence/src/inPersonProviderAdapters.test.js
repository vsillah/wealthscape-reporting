import assert from "node:assert/strict";
import test from "node:test";
import { createInPersonAdapters, fixtureInPersonAdapters } from "./inPersonProviderAdapters.js";

const request = {
  room: { roomId: "lon", participantIds: ["amara", "jordan", "sam"] },
  calendar: { caseName: "Project Meridian", cueId: "c3" },
  meeting: { caseName: "Project Meridian" },
  transcript: { caseName: "Project Meridian" },
  handoff: { caseName: "Project Meridian", cueId: "c2" },
};
const invoke = (adapters) => ({
  room: adapters.room.getReadiness(request.room),
  calendar: adapters.calendar.stageInvitation(request.calendar),
  meeting: adapters.meeting.assignLink(request.meeting),
  transcript: adapters.transcript.ingest(request.transcript),
  handoff: adapters.handoff.stageNextStep(request.handoff),
});

test("default adapter contracts return deterministic, synthetic fixture results", () => {
  assert.equal(createInPersonAdapters(), fixtureInPersonAdapters);
  const first = invoke(createInPersonAdapters());
  assert.deepEqual(invoke(createInPersonAdapters()), first);
  assert.deepEqual(Object.keys(first), ["room", "calendar", "meeting", "transcript", "handoff"]);
  for (const result of Object.values(first)) {
    assert.equal(result.status, "ready");
    assert.equal(result.provenance.kind, "fixture");
    assert.equal(result.provenance.synthetic, true);
    assert.ok(result.provenance.source);
    assert.deepEqual(result.sideEffects, []);
  }
  assert.equal(first.room.data.name, "London 4C");
  assert.equal(first.room.data.capacity, 10);
  assert.equal(first.room.data.available, true);
  assert.equal(first.room.data.checks.Microphone, "ok");
  assert.equal(first.calendar.data.sent, false);
  assert.equal(first.calendar.data.invitationId, null);
  assert.equal(first.meeting.data.joinUrl, null);
  assert.equal(first.meeting.data.assigned, false);
  assert.deepEqual(first.transcript.data.cues.map((cue) => cue.start), [0, 6, 12]);
  assert.deepEqual(first.transcript.data.notes.map((note) => note.cueIds[0]), ["c1", "c2", "c3"]);
  assert.equal(first.handoff.data.written, false);
  assert.equal(first.handoff.data.reportId, null);
});

test("unknown fixture inputs fail closed without inventing room, event, or report state", () => {
  assert.equal(fixtureInPersonAdapters.room.getReadiness({ roomId: "missing", participantIds: ["amara"] }).status, "not_found");
  assert.equal(fixtureInPersonAdapters.calendar.stageInvitation({ caseName: "Other", cueId: "c3" }).data, null);
  assert.equal(fixtureInPersonAdapters.transcript.ingest({ caseName: "Other" }).data, null);
  assert.equal(fixtureInPersonAdapters.handoff.stageNextStep({ caseName: "Project Meridian", cueId: "c3" }).data, null);
});

test("live adapter methods are unconfigured and make no network or provider side effects", () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = () => { calls += 1; throw new Error("network call forbidden"); };
  try {
    const results = invoke(createInPersonAdapters({ mode: "live" }));
    for (const [kind, result] of Object.entries(results)) {
      assert.equal(result.status, "unconfigured");
      assert.equal(result.data, null);
      assert.deepEqual(result.provenance, { kind: "none", source: `${kind}:live-adapter-not-configured`, synthetic: false });
      assert.deepEqual(result.sideEffects, []);
    }
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = previousFetch;
  }
  assert.throws(() => createInPersonAdapters({ mode: "surprise" }), TypeError);
});
