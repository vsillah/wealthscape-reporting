import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES, actionTarget, cueAtTime } from "./meetingArtifact.js";

test("video cue boundaries select the line heard at each segment", () => {
  assert.equal(cueAtTime(0), "c1");
  assert.equal(cueAtTime(5.99), "c1");
  assert.equal(cueAtTime(6), "c2");
  assert.equal(cueAtTime(11.99), "c2");
  assert.equal(cueAtTime(12), "c3");
  assert.equal(cueAtTime(18), "c3");
});

test("derived notes and local actions point to actual transcript cues", () => {
  const ids = new Set(MEETING_CUES.map((cue) => cue.id));
  assert.ok(MEETING_NOTES.every((note) => note.cueIds.length && note.cueIds.every((id) => ids.has(id))));
  assert.ok(Object.values(MEETING_ACTIONS).every((action) => ids.has(action.sourceCue)));
});

test("every highlighted transcript action has a local downstream target", () => {
  assert.deepEqual(MEETING_CUES.map((cue) => cue.action), ["caseStep", "caseStep", "followUp"]);
  for (const cue of MEETING_CUES) {
    assert.ok(cue.text.includes(cue.actionText));
    assert.ok(cue.actionLabel);
    assert.ok(actionTarget(cue.action));
  }
  assert.equal(actionTarget("liveProvider"), null);
});

test("in-person journey has separate stages and committed local sources", () => {
  assert.deepEqual(IN_PERSON_JOURNEY.stages, ["Prep", "In room", "Takeaways"]);
  assert.equal(IN_PERSON_JOURNEY.roomId, "lon");
  assert.ok(existsSync(new URL(`../public${IN_PERSON_JOURNEY.audio}`, import.meta.url)));
  assert.ok(existsSync(new URL(`../public${IN_PERSON_JOURNEY.roomImage}`, import.meta.url)));
  assert.ok(existsSync(new URL(`../public${IN_PERSON_JOURNEY.sceneImage}`, import.meta.url)));
  assert.deepEqual(MEETING_CUES.map(({ id, action }) => [id, action]), [["c1", "caseStep"], ["c2", "caseStep"], ["c3", "followUp"]]);
});
