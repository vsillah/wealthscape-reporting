import { TEAM_LEAD_CASE_PLAN } from "./data.js";
import { IN_PERSON_JOURNEY, MEETING_ACTIONS, MEETING_CUES } from "./meetingArtifact.js";

/**
 * @typedef {{kind: "fixture" | "none", source: string, synthetic: boolean, persisted: false}} PersistenceProvenance
 * @typedef {{status: "fixture" | "not_found" | "unconfigured" | "unauthenticated" | "unauthorized",
 *   data: object | null, provenance: PersistenceProvenance, sideEffects: readonly []}} PersistenceResult
 * @typedef {{readContext: () => PersistenceResult,
 *   stageAction: (request: {actionKey: string, cueId: string}) => PersistenceResult}} InPersonPersistence
 */

/**
 * Convex-ready record shape, deliberately kept outside `convex/` until an authorized
 * deployment, auth provider, and migration plan exist. IDs here are fixture keys;
 * a later Convex schema must use `v.id` for document references and indexed reads.
 */
export const IN_PERSON_RECORD_CONTRACT = Object.freeze({
  workspaceCases: { fields: ["workspaceKey", "caseKey", "ownerSubject?", "sourceKind"], indexes: [["workspaceKey", "caseKey"]] },
  meetingArtifacts: { fields: ["workspaceKey", "caseKey", "artifactKey", "mediaPath", "sourceKind", "sourceProvider?", "synthetic", "providerGenerationId?"], indexes: [["workspaceKey", "caseKey"], ["artifactKey"]] },
  stagedActions: { fields: ["workspaceKey", "caseKey", "actionKey", "cueId", "target", "actorSubject?", "status"], indexes: [["workspaceKey", "caseKey"], ["actionKey"]] },
  auditEvents: { fields: ["workspaceKey", "caseKey", "eventKey", "actionKey?", "sourceKind", "actorSubject?", "status"], indexes: [["workspaceKey", "caseKey"], ["eventKey"]] },
});

const NO_EFFECTS = Object.freeze([]);
const provenance = Object.freeze({ kind: "fixture", source: "project-meridian:committed-sample", synthetic: true, persisted: false });
const fixtureResult = (data) => ({ status: "fixture", data, provenance, sideEffects: NO_EFFECTS });
const blocked = (status, reason) => ({ status, data: null, provenance: { kind: "none", source: reason, synthetic: false, persisted: false }, sideEffects: NO_EFFECTS });

/**
 * Pure policy check. `identity` and `membership` must come from a trusted backend
 * auth context; browser-supplied membership is never sufficient for a live write.
 * No user row or session is created here.
 */
export function assessInPersonAccess({ identity, membership, workspaceKey }) {
  if (!identity?.subject) return { state: "unauthenticated", subject: null };
  if (!membership || membership.subject !== identity.subject || membership.workspaceKey !== workspaceKey)
    return { state: "unauthorized", subject: identity.subject };
  return { state: "authenticated", subject: identity.subject };
}

const caseKey = "project-meridian";
const workspaceKey = "synthetic-workspace";
const fixtureContext = Object.freeze({
  workspaceCase: { workspaceKey, caseKey, ownerSubject: null, sourceKind: "fixture", title: TEAM_LEAD_CASE_PLAN.case.name },
  meetingArtifact: { workspaceKey, caseKey, artifactKey: "project-meridian-in-room", mediaPath: IN_PERSON_JOURNEY.video, sourceKind: "fixture", sourceProvider: "heygen-video-1", synthetic: true, providerGenerationId: "d9844f3963604d9ca0a8bcf94cb08f1f" },
  stagedActions: [
    { workspaceKey, caseKey, actionKey: "follow-up", cueId: MEETING_ACTIONS.followUp.sourceCue, target: "case-local-meeting-draft", actorSubject: null, status: "local-draft" },
    { workspaceKey, caseKey, actionKey: "case-step", cueId: MEETING_ACTIONS.caseStep.sourceCue, target: "case-local-next-step", actorSubject: null, status: "local-draft" },
  ],
  auditEvents: [],
});

/**
 * Default fixture mode exposes only a deterministic read and a local action preview.
 * Convex mode has no client, function call, or write path in this slice. Even a
 * supplied configuration and authenticated identity cannot activate persistence.
 * @returns {InPersonPersistence}
 */
export function createInPersonPersistence({ mode = "fixture", configured = false, identity = null, membership = null } = {}) {
  if (mode !== "fixture" && mode !== "convex") throw new TypeError(`Unknown in-person persistence mode: ${mode}`);
  const unavailable = () => {
    if (!configured) return blocked("unconfigured", "convex:configuration-missing");
    const access = assessInPersonAccess({ identity, membership, workspaceKey });
    if (access.state !== "authenticated") return blocked(access.state, "convex:identity-or-membership-missing");
    return blocked("unconfigured", "convex:adapter-not-implemented");
  };
  if (mode === "convex") return { readContext: unavailable, stageAction: unavailable };
  return {
    readContext: () => fixtureResult(structuredClone(fixtureContext)),
    stageAction: ({ actionKey, cueId }) => {
      const action = fixtureContext.stagedActions.find((item) => item.actionKey === actionKey && item.cueId === cueId);
      if (!action || !MEETING_CUES.some((cue) => cue.id === cueId)) return blocked("not_found", "fixture:action-not-found");
      return fixtureResult({ ...action, auditEvent: { workspaceKey, caseKey, eventKey: `${actionKey}:${cueId}:preview`, actionKey, sourceKind: "fixture", actorSubject: null, status: "preview-only" } });
    },
  };
}
