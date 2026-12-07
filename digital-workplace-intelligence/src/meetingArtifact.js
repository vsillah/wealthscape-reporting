// A 15-second, fully synthetic excerpt made from the existing persona portraits.
// Cue boundaries match the three five-second segments in scripts/build-meeting-artifact.sh.
export const MEETING_CUES = [
  { id: "c1", start: 0, end: 5, speaker: "amara", text: "We have two options. Jordan, please show the downside case before Thursday." },
  { id: "c2", start: 5, end: 10, speaker: "jordan", text: "I will check the assumptions and put the open questions in the decision brief." },
  { id: "c3", start: 10, end: 15, speaker: "sam", text: "I can review the evidence and hold the Thursday follow up for the team." },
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

export function cueAtTime(time) {
  return MEETING_CUES.find((cue) => time >= cue.start && time < cue.end)?.id ?? MEETING_CUES.at(-1).id;
}
