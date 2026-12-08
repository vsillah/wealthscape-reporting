import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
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
  assert.ok(existsSync(new URL(`../public${IN_PERSON_JOURNEY.video}`, import.meta.url)));
  assert.deepEqual(MEETING_CUES.map(({ id, action }) => [id, action]), [["c1", "caseStep"], ["c2", "caseStep"], ["c3", "followUp"]]);
});

test("in-person motion media has an 18-second H.264/AAC timeline", () => {
  const file = new URL(`../public${IN_PERSON_JOURNEY.video}`, import.meta.url);
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_name,nb_frames", "-of", "json", file.pathname], { encoding: "utf8" });
  assert.equal(probe.status, 0, probe.stderr);
  const media = JSON.parse(probe.stdout);
  assert.equal(Number(media.format.duration), 18);
  assert.deepEqual(media.streams.map((stream) => stream.codec_name), ["h264", "aac"]);
  assert.equal(Number(media.streams[0].nb_frames), 432);
});

test("the checked-in HeyGen room source contains changing video frames", () => {
  const file = new URL("../assets/meeting/sources/london-in-room-heygen.mp4", import.meta.url);
  const frameHash = (second) => {
    const result = spawnSync("ffmpeg", ["-v", "error", "-ss", String(second), "-i", file.pathname, "-frames:v", "1", "-f", "md5", "-"], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  assert.notEqual(frameHash(2), frameHash(4));
  assert.notEqual(frameHash(8), frameHash(10));
  assert.notEqual(frameHash(14), frameHash(16));
});

test("the original provider-backed conference video remains unchanged", () => {
  const bytes = readFileSync(new URL("../public/assets/meeting/project-meridian-synthetic.mp4", import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), "7ae98d4b46de2844b82e19fb3ec248dfb915239e9749d32ba22b32ef6c4ac156");
});
