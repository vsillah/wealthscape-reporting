import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const sourceKind = v.union(v.literal("fixture"), v.literal("persisted"));

export default defineSchema({
  // Convex Auth owns usernames, passkeys, and sessions in its components.
  users: defineTable({}),
  workspaces: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
  }).index("by_ownerId", ["ownerId"]),
  cases: defineTable({
    workspaceId: v.id("workspaces"),
    ownerId: v.id("users"),
    title: v.string(),
    sourceKind,
  }).index("by_workspaceId", ["workspaceId"])
    .index("by_workspaceId_and_ownerId", ["workspaceId", "ownerId"]),
  meetingArtifacts: defineTable({
    workspaceId: v.id("workspaces"),
    caseId: v.id("cases"),
    sourceKind,
    synthetic: v.boolean(),
    mediaPath: v.optional(v.string()),
    sourceProvider: v.optional(v.string()),
    providerGenerationId: v.optional(v.string()),
  }).index("by_workspaceId_and_caseId", ["workspaceId", "caseId"]),
  stagedActions: defineTable({
    workspaceId: v.id("workspaces"),
    caseId: v.id("cases"),
    actorId: v.id("users"),
    cueId: v.string(),
    actionKind: v.union(v.literal("followUp"), v.literal("caseStep")),
    status: v.union(v.literal("staged"), v.literal("applied")),
    sourceKind,
  }).index("by_workspaceId_and_caseId", ["workspaceId", "caseId"])
    .index("by_actorId", ["actorId"]),
  auditEvents: defineTable({
    workspaceId: v.id("workspaces"),
    caseId: v.id("cases"),
    actorId: v.optional(v.id("users")),
    eventKind: v.string(),
    sourceKind,
    occurredAt: v.number(),
    detail: v.optional(v.string()),
  }).index("by_workspaceId_and_caseId", ["workspaceId", "caseId"]),
});
