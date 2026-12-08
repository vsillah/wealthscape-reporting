// An 18-second, fully synthetic excerpt made from the existing persona portraits.
// Cue boundaries match the three six-second scenes in scripts/build-meeting-artifact.py.
export const MEETING_CUES = [
  { id: "c1", start: 0, end: 6, speaker: "amara", text: "We have two options. Jordan, please show the downside case before Thursday.", actionText: "show the downside case before Thursday", action: "caseStep", actionLabel: "Add downside case to plan" },
  { id: "c2", start: 6, end: 12, speaker: "jordan", text: "I will check the assumptions and put the open questions in the decision brief.", actionText: "put the open questions in the decision brief", action: "caseStep", actionLabel: "Add questions to plan" },
  { id: "c3", start: 12, end: 18, speaker: "sam", text: "I can review the evidence and hold the Thursday follow up for the team.", actionText: "hold the Thursday follow up for the team", action: "followUp", actionLabel: "Stage follow-up invite" },
];

export const MEETING_NOTES = [
  { id: "n1", label: "Decision", text: "Keep both options in view until the downside case is clear.", cueIds: ["c1"] },
  { id: "n2", label: "Report input", text: "Add assumptions and open questions to the decision brief.", cueIds: ["c2"] },
  { id: "n3", label: "Next action", text: "Review evidence and prepare a Thursday follow up.", cueIds: ["c3"] },
];

export const MEETING_ACTIONS = {
  followUp: { title: "Thursday options review · invite draft", detail: "13:00 · Amara, Jordan, Sam · no invitation sent", sourceCue: "c3" },
  caseStep: { title: "Add downside case and open questions to the decision brief", detail: "Local case-plan step · owner Jordan · no report changed", sourceCue: "c1" },
};

export const IN_PERSON_JOURNEY = {
  stages: ["Prep", "In room", "Takeaways"],
  roomId: "lon",
  roomImage: "/assets/rooms/london-4c.webp",
  sceneImage: "/assets/meeting/project-meridian-in-room.webp",
  video: "/assets/meeting/project-meridian-in-room-motion.mp4",
  audio: "/assets/meeting/project-meridian-synthetic-audio.m4a",
  sharing: "Options page and decision brief outline",
};

export function cueAtTime(time) {
  return MEETING_CUES.find((cue) => time >= cue.start && time < cue.end)?.id ?? MEETING_CUES.at(-1).id;
}

export function actionTarget(action) {
  return action === "followUp" ? "case-local-meeting-draft" : action === "caseStep" ? "case-local-next-step" : null;
}
