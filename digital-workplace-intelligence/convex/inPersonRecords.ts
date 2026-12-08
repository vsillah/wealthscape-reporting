import { ConvexError, v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { components } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { requireCaseOwner } from "./ownership";

const WORKSPACE_KEY = "synthetic-workspace";
const CASE_KEY = "project-meridian";
const MEDIA_PATH = "/assets/meeting/project-meridian-in-room-motion.mp4";
const GENERATION_ID = "d9844f3963604d9ca0a8bcf94cb08f1f";
const sourceKind = v.union(v.literal("fixture"), v.literal("persisted"));
const actionKind = v.union(v.literal("followUp"), v.literal("caseStep"));
const cueId = v.union(v.literal("c1"), v.literal("c2"), v.literal("c3"));

function validCueAction(action: "followUp" | "caseStep", cue: "c1" | "c2" | "c3") {
  return action === "followUp" ? cue === "c3" : cue === "c1" || cue === "c2";
}

export const getMySyntheticCase = query({
  args: {},
  returns: v.union(v.null(), v.object({ username: v.union(v.string(), v.null()), caseId: v.union(v.id("cases"), v.null()) })),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const username = await ctx.runQuery(components.authUsername.public.getUsername, { userId });
    const workspace = await ctx.db.query("workspaces")
      .withIndex("by_ownerId_and_fixtureKey", (q) => q.eq("ownerId", userId).eq("fixtureKey", WORKSPACE_KEY)).unique();
    const caseRecord = workspace ? await ctx.db.query("cases")
      .withIndex("by_workspaceId_and_fixtureKey", (q) => q.eq("workspaceId", workspace._id).eq("fixtureKey", CASE_KEY)).unique() : null;
    return { username, caseId: caseRecord?.ownerId === userId ? caseRecord._id : null };
  },
});

export const createSyntheticCase = mutation({
  args: {},
  returns: v.object({ caseId: v.id("cases"), created: v.boolean() }),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Unauthenticated");
    const workspace = await ctx.db.query("workspaces")
      .withIndex("by_ownerId_and_fixtureKey", (q) => q.eq("ownerId", userId).eq("fixtureKey", WORKSPACE_KEY)).unique();
    const workspaceId = workspace?._id ?? await ctx.db.insert("workspaces", {
      name: "Synthetic workspace", ownerId: userId, fixtureKey: WORKSPACE_KEY,
    });
    const existing = await ctx.db.query("cases")
      .withIndex("by_workspaceId_and_fixtureKey", (q) => q.eq("workspaceId", workspaceId).eq("fixtureKey", CASE_KEY)).unique();
    if (existing) {
      await requireCaseOwner(ctx, existing._id);
      return { caseId: existing._id, created: false };
    }
    const caseId = await ctx.db.insert("cases", {
      workspaceId, ownerId: userId, title: "Project Meridian", sourceKind: "fixture", fixtureKey: CASE_KEY,
    });
    await ctx.db.insert("meetingArtifacts", {
      workspaceId, caseId, sourceKind: "fixture", synthetic: true, mediaPath: MEDIA_PATH,
      sourceProvider: "heygen-video-1", providerGenerationId: GENERATION_ID,
    });
    await ctx.db.insert("auditEvents", {
      workspaceId, caseId, actorId: userId, eventKind: "synthetic-case-created", sourceKind: "fixture", occurredAt: Date.now(),
    });
    return { caseId, created: true };
  },
});

export const readSyntheticCase = query({
  args: { caseId: v.id("cases") },
  returns: v.object({
    status: v.literal("persisted"),
    workspace: v.object({ name: v.string() }),
    caseRecord: v.object({ title: v.string(), sourceKind }),
    artifact: v.union(v.null(), v.object({ mediaPath: v.union(v.string(), v.null()), sourceKind, synthetic: v.boolean(), sourceProvider: v.union(v.string(), v.null()), providerGenerationId: v.union(v.string(), v.null()) })),
    stagedActions: v.array(v.object({ cueId: v.string(), actionKind, status: v.union(v.literal("staged"), v.literal("applied")), sourceKind })),
  }),
  handler: async (ctx, { caseId }) => {
    const { caseRecord, workspace } = await requireCaseOwner(ctx, caseId);
    const artifact = await ctx.db.query("meetingArtifacts")
      .withIndex("by_workspaceId_and_caseId", (q) => q.eq("workspaceId", workspace._id).eq("caseId", caseId)).first();
    const actions = await ctx.db.query("stagedActions")
      .withIndex("by_workspaceId_and_caseId", (q) => q.eq("workspaceId", workspace._id).eq("caseId", caseId)).take(20);
    return {
      status: "persisted" as const,
      workspace: { name: workspace.name },
      caseRecord: { title: caseRecord.title, sourceKind: caseRecord.sourceKind },
      artifact: artifact ? {
        mediaPath: artifact.mediaPath ?? null, sourceKind: artifact.sourceKind, synthetic: artifact.synthetic,
        sourceProvider: artifact.sourceProvider ?? null, providerGenerationId: artifact.providerGenerationId ?? null,
      } : null,
      stagedActions: actions.map((action) => ({ cueId: action.cueId, actionKind: action.actionKind, status: action.status, sourceKind: action.sourceKind })),
    };
  },
});

export const stageSyntheticAction = mutation({
  args: { caseId: v.id("cases"), cueId, actionKind },
  returns: v.object({ actionId: v.id("stagedActions"), created: v.boolean() }),
  handler: async (ctx, { caseId, cueId: cue, actionKind: action }) => {
    const { userId, workspace } = await requireCaseOwner(ctx, caseId);
    if (!validCueAction(action, cue)) throw new ConvexError("Invalid synthetic cue/action pair");
    const existing = await ctx.db.query("stagedActions")
      .withIndex("by_caseId_and_cueId_and_actionKind", (q) => q.eq("caseId", caseId).eq("cueId", cue).eq("actionKind", action)).unique();
    if (existing) return { actionId: existing._id, created: false };
    const actionId = await ctx.db.insert("stagedActions", {
      workspaceId: workspace._id, caseId, actorId: userId, cueId: cue, actionKind: action, status: "staged", sourceKind: "fixture",
    });
    await ctx.db.insert("auditEvents", {
      workspaceId: workspace._id, caseId, actorId: userId, eventKind: "synthetic-action-staged", sourceKind: "fixture", occurredAt: Date.now(),
      detail: `${action}:${cue}`,
    });
    return { actionId, created: true };
  },
});
