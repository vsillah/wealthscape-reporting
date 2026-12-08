import { TEAM_LEAD_CASE_PLAN, TOOLS } from "./data.js";
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES, MEETING_NOTES } from "./meetingArtifact.js";

/**
 * @typedef {"room" | "calendar" | "meeting" | "transcript" | "handoff"} ProviderKind
 * @typedef {{kind: "fixture" | "none", source: string, synthetic: boolean}} Provenance
 * @typedef {{status: "ready" | "not_found" | "unconfigured", data: object | null,
 *   provenance: Provenance, sideEffects: readonly []}} AdapterResult
 * @typedef {{room: {getReadiness: (request: {roomId: string, participantIds: string[]}) => AdapterResult},
 *   calendar: {stageInvitation: (request: {caseName: string, cueId: string}) => AdapterResult},
 *   meeting: {assignLink: (request: {caseName: string}) => AdapterResult},
 *   transcript: {ingest: (request: {caseName: string}) => AdapterResult},
 *   handoff: {stageNextStep: (request: {caseName: string, cueId: string}) => AdapterResult}}} InPersonAdapters
 *
 * These contracts describe local review results, not provider writes. A live implementation
 * needs a separate authorization, identity, and privacy design before it can replace them.
 */

const NO_EFFECTS = Object.freeze([]);
const CASE_NAME = TEAM_LEAD_CASE_PLAN.case.name;
const fixture = (source, data) => ({ status: "ready", data, provenance: { kind: "fixture", source, synthetic: true }, sideEffects: NO_EFFECTS });
const missing = (source) => ({ status: "not_found", data: null, provenance: { kind: "fixture", source, synthetic: true }, sideEffects: NO_EFFECTS });
const unconfigured = (kind) => ({ status: "unconfigured", data: null, provenance: { kind: "none", source: `${kind}:live-adapter-not-configured`, synthetic: false }, sideEffects: NO_EFFECTS });

/** @type {InPersonAdapters} */
export const fixtureInPersonAdapters = Object.freeze({
  room: {
    getReadiness: ({ roomId, participantIds }) => {
      const room = TOOLS.rooms.list.find((item) => item.id === roomId && !item.error);
      const participants = TEAM_LEAD_CASE_PLAN.members.filter((item) => participantIds?.includes(item.id));
      if (!room || !Array.isArray(participantIds) || participants.length !== participantIds.length) return missing("room:local-fixture");
      return fixture("room:local-fixture", { roomId: room.id, name: room.name, capacity: room.seats, participantIds: [...participantIds], available: room.seats >= participantIds.length, checks: { ...room.checks }, bookingId: null, verifiedLive: false });
    },
  },
  calendar: {
    stageInvitation: ({ caseName, cueId }) => caseName === CASE_NAME && cueId === MEETING_ACTIONS.followUp.sourceCue
      ? fixture("case-plan:local-calendar-fixture", { caseName, cueId, title: MEETING_ACTIONS.followUp.title, time: TEAM_LEAD_CASE_PLAN.case.next, participantIds: TEAM_LEAD_CASE_PLAN.members.map((item) => item.id), invitationId: null, sent: false })
      : missing("case-plan:local-calendar-fixture"),
  },
  meeting: {
    assignLink: ({ caseName }) => caseName === CASE_NAME
      ? fixture("meeting:in-person-fixture", { caseName, mode: "in-person", roomId: IN_PERSON_JOURNEY.roomId, provider: null, joinUrl: null, assigned: false })
      : missing("meeting:in-person-fixture"),
  },
  transcript: {
    ingest: ({ caseName }) => caseName === CASE_NAME
      ? fixture("meeting:committed-synthetic-cues", { caseName, cues: MEETING_CUES.map((cue) => ({ ...cue })), notes: MEETING_NOTES.map((note) => ({ ...note, cueIds: [...note.cueIds] })), providerJobId: null, ingestedLive: false })
      : missing("meeting:committed-synthetic-cues"),
  },
  handoff: {
    stageNextStep: ({ caseName, cueId }) => caseName === CASE_NAME && MEETING_CUES.some((cue) => cue.id === cueId && cue.action === "caseStep")
      ? fixture("case-plan:local-next-step-fixture", { caseName, cueId, title: MEETING_ACTIONS.caseStep.title, target: "case-local-next-step", reportId: null, written: false })
      : missing("case-plan:local-next-step-fixture"),
  },
});

/**
 * Default is deterministic fixture mode. Requesting live mode exposes the same method
 * signatures but always returns `unconfigured`; it never discovers credentials or calls out.
 * @param {{mode?: "fixture" | "live"}} options
 * @returns {InPersonAdapters}
 */
export function createInPersonAdapters({ mode = "fixture" } = {}) {
  if (mode === "fixture") return fixtureInPersonAdapters;
  if (mode !== "live") throw new TypeError(`Unknown in-person adapter mode: ${mode}`);
  return {
    room: { getReadiness: () => unconfigured("room") },
    calendar: { stageInvitation: () => unconfigured("calendar") },
    meeting: { assignLink: () => unconfigured("meeting") },
    transcript: { ingest: () => unconfigured("transcript") },
    handoff: { stageNextStep: () => unconfigured("handoff") },
  };
}
