import assert from "node:assert/strict";
import test from "node:test";
import { MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, cueAtTime } from "./meetingArtifact.js";

test("video cue boundaries select the line heard at each segment", () => {
  assert.equal(cueAtTime(0), "c1");
  assert.equal(cueAtTime(4.99), "c1");
  assert.equal(cueAtTime(5), "c2");
  assert.equal(cueAtTime(9.99), "c2");
  assert.equal(cueAtTime(10), "c3");
  assert.equal(cueAtTime(15), "c3");
});

test("derived notes and local actions point to actual transcript cues", () => {
  const ids = new Set(MEETING_CUES.map((cue) => cue.id));
  assert.ok(MEETING_NOTES.every((note) => note.cueIds.length && note.cueIds.every((id) => ids.has(id))));
  assert.ok(Object.values(MEETING_ACTIONS).every((action) => ids.has(action.sourceCue)));
});
