import { RELATIONSHIP_CONTEXT, TEAM_LEAD_CASE_PLAN } from "./data.js";
import { IN_PERSON_JOURNEY, MEETING_CUES, MEETING_NOTES } from "./meetingArtifact.js";

/**
 * Read-only provider boundaries for the first Joonta pilot foundation.
 *
 * These contracts normalize source context into the Case Thread shape without
 * importing provider records or allowing calendar, meeting, or transcript writes.
 * A live implementation needs separate authorization, identity, consent,
 * retention, and audit design before these boundaries can call a provider.
 */

/** @typedef {"calendar" | "meeting" | "transcript"} JoontaReadProviderKind */
/** @typedef {{kind: "fixture" | "none", source: string, synthetic: boolean}} ReadProvenance */
/** @typedef {{status: "ready" | "not_found" | "unconfigured", data: object | null,
 * provenance: ReadProvenance, sideEffects: readonly []}} ReadResult */

export const CASE_THREAD_STAGES = Object.freeze(["prepare", "meet", "report", "next"]);
const NO_EFFECTS = Object.freeze([]);
const CASE_NAME = TEAM_LEAD_CASE_PLAN.case.name;

const fixture = (source, data) => ({
  status: "ready",
  data,
  provenance: { kind: "fixture", source, synthetic: true },
  sideEffects: NO_EFFECTS,
});

const missing = (source) => ({
  status: "not_found",
  data: null,
  provenance: { kind: "fixture", source, synthetic: true },
  sideEffects: NO_EFFECTS,
});

const unconfigured = (kind) => ({
  status: "unconfigured",
  data: null,
  provenance: { kind: "none", source: `${kind}:live-read-adapter-not-configured`, synthetic: false },
  sideEffects: NO_EFFECTS,
});

const normalizeEvent = (day, event) => ({
  id: event.id,
  dateLabel: day.date,
  time: event.time,
  duration: event.duration,
  title: event.title,
  type: event.type,
  ownerId: event.owner,
  milestoneId: event.milestone,
});

/**
 * Normalize the current case fixture into the product's four-stage thread.
 * This is intentionally provider-neutral so persisted records can adopt the
 * same shape after a separately approved pilot design.
 */
export function normalizeCaseThread({ casePlan = TEAM_LEAD_CASE_PLAN, meeting = RELATIONSHIP_CONTEXT.meeting } = {}) {
  const events = casePlan.calendar.flatMap((day) => day.meetings.map((event) => normalizeEvent(day, event)));
  return {
    id: casePlan.case.name.toLowerCase().replaceAll(" ", "-"),
    title: casePlan.case.name,
    detail: casePlan.case.detail,
    stage: casePlan.case.stage,
    next: casePlan.case.next,
    deliverable: casePlan.case.deliverable,
    stages: CASE_THREAD_STAGES.map((id) => ({ id, status: id === "prepare" ? "active" : "ready" })),
    calendar: events,
    meeting: {
      title: meeting.title,
      date: meeting.date,
      duration: meeting.duration,
      participantCount: Number.parseInt(meeting.participants, 10),
      transcriptAvailable: meeting.transcript === "Transcript available",
    },
    provenance: { kind: "fixture", source: "case-plan:local-case-thread-fixture", synthetic: true },
  };
}

/** @type {{calendar: {listEvents: (request: {caseName: string}) => ReadResult},
 * meeting: {getMeeting: (request: {caseName: string}) => ReadResult},
 * transcript: {getTranscript: (request: {caseName: string}) => ReadResult}}} */
export const fixtureJoontaReadAdapters = Object.freeze({
  calendar: {
    listEvents: ({ caseName }) => caseName === CASE_NAME
      ? fixture("case-plan:local-calendar-fixture", {
        caseName,
        events: TEAM_LEAD_CASE_PLAN.calendar.flatMap((day) => day.meetings.map((event) => normalizeEvent(day, event))),
      })
      : missing("case-plan:local-calendar-fixture"),
  },
  meeting: {
    getMeeting: ({ caseName }) => caseName === CASE_NAME
      ? fixture("meeting:in-person-fixture", {
        caseName,
        mode: "in-person",
        roomId: IN_PERSON_JOURNEY.roomId,
        title: RELATIONSHIP_CONTEXT.meeting.title,
        date: RELATIONSHIP_CONTEXT.meeting.date,
        duration: RELATIONSHIP_CONTEXT.meeting.duration,
        participantCount: Number.parseInt(RELATIONSHIP_CONTEXT.meeting.participants, 10),
        transcriptAvailable: true,
        joinUrl: null,
      })
      : missing("meeting:in-person-fixture"),
  },
  transcript: {
    getTranscript: ({ caseName }) => caseName === CASE_NAME
      ? fixture("meeting:committed-synthetic-cues", {
        caseName,
        cues: MEETING_CUES.map((cue) => ({ ...cue })),
        notes: MEETING_NOTES.map((note) => ({ ...note, cueIds: [...note.cueIds] })),
        providerJobId: null,
      })
      : missing("meeting:committed-synthetic-cues"),
  },
});

/**
 * Fixture mode is the only configured mode. Live mode keeps the contract
 * visible while failing closed and avoiding credential discovery or network I/O.
 * @param {{mode?: "fixture" | "live"}} options
 */
export function createJoontaReadAdapters({ mode = "fixture" } = {}) {
  if (mode === "fixture") return fixtureJoontaReadAdapters;
  if (mode !== "live") throw new TypeError(`Unknown Joonta read adapter mode: ${mode}`);
  return {
    calendar: { listEvents: () => unconfigured("calendar") },
    meeting: { getMeeting: () => unconfigured("meeting") },
    transcript: { getTranscript: () => unconfigured("transcript") },
  };
}
