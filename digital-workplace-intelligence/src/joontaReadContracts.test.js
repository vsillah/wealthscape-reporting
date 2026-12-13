import assert from "node:assert/strict";
import test from "node:test";
import { CASE_THREAD_STAGES, createJoontaReadAdapters, normalizeCaseThread } from "./joontaReadContracts.js";

const CASE_NAME = "Project Meridian";

test("normalizes the fixture into one four-stage Case Thread", () => {
  const thread = normalizeCaseThread();
  assert.equal(thread.id, "project-meridian");
  assert.deepEqual(thread.stages.map(({ id }) => id), CASE_THREAD_STAGES);
  assert.equal(thread.stages[0].status, "active");
  assert.equal(thread.calendar.length, 6);
  assert.equal(thread.meeting.participantCount, 4);
  assert.deepEqual(thread.provenance, { kind: "fixture", source: "case-plan:local-case-thread-fixture", synthetic: true });
});

test("default read adapters return deterministic, source-linked fixture results", () => {
  const first = createJoontaReadAdapters();
  const second = createJoontaReadAdapters();
  const results = [
    first.calendar.listEvents({ caseName: CASE_NAME }),
    first.meeting.getMeeting({ caseName: CASE_NAME }),
    first.transcript.getTranscript({ caseName: CASE_NAME }),
  ];
  const resultsAgain = [
    second.calendar.listEvents({ caseName: CASE_NAME }),
    second.meeting.getMeeting({ caseName: CASE_NAME }),
    second.transcript.getTranscript({ caseName: CASE_NAME }),
  ];
  assert.deepEqual(resultsAgain, results);
  for (const result of results) {
    assert.equal(result.status, "ready");
    assert.equal(result.provenance.kind, "fixture");
    assert.equal(result.provenance.synthetic, true);
    assert.deepEqual(result.sideEffects, []);
  }
  assert.deepEqual(results[0].data.events.map(({ id }) => id), ["m1", "m2", "m3", "m4", "m5", "m6"]);
  assert.equal(results[1].data.joinUrl, null);
  assert.deepEqual(results[2].data.cues.map(({ id }) => id), ["c1", "c2", "c3"]);
});

test("unknown fixture cases fail closed", () => {
  const adapters = createJoontaReadAdapters();
  for (const result of [
    adapters.calendar.listEvents({ caseName: "Other" }),
    adapters.meeting.getMeeting({ caseName: "Other" }),
    adapters.transcript.getTranscript({ caseName: "Other" }),
  ]) {
    assert.equal(result.status, "not_found");
    assert.equal(result.data, null);
    assert.equal(result.provenance.synthetic, true);
    assert.deepEqual(result.sideEffects, []);
  }
});

test("live mode is explicitly unconfigured and never calls the network", () => {
  const previousFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = () => { calls += 1; throw new Error("network call forbidden"); };
  try {
    const adapters = createJoontaReadAdapters({ mode: "live" });
    const results = [
      adapters.calendar.listEvents({ caseName: CASE_NAME }),
      adapters.meeting.getMeeting({ caseName: CASE_NAME }),
      adapters.transcript.getTranscript({ caseName: CASE_NAME }),
    ];
    for (const [kind, result] of ["calendar", "meeting", "transcript"].map((kind, index) => [kind, results[index]])) {
      assert.equal(result.status, "unconfigured");
      assert.equal(result.data, null);
      assert.deepEqual(result.provenance, { kind: "none", source: `${kind}:live-read-adapter-not-configured`, synthetic: false });
      assert.deepEqual(result.sideEffects, []);
    }
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = previousFetch;
  }
  assert.throws(() => createJoontaReadAdapters({ mode: "surprise" }), TypeError);
});
