import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "./_generated/dataModel";
import type { QueryCtx, MutationCtx } from "./_generated/server";

export function assertCaseOwnership(userId: Id<"users">, caseRecord: {ownerId: Id<"users">; workspaceId: Id<"workspaces">} | null, workspace: {ownerId: Id<"users">} | null) {
  if (!caseRecord || caseRecord.ownerId !== userId || !workspace || workspace.ownerId !== userId)
    throw new ConvexError("Unauthorized");
}

// Every case-scoped read and mutation uses this server-side guard.
export async function requireCaseOwner(ctx: QueryCtx | MutationCtx, caseId: Id<"cases">) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Unauthenticated");
  const caseRecord = await ctx.db.get(caseId);
  const workspace = caseRecord ? await ctx.db.get(caseRecord.workspaceId) : null;
  assertCaseOwnership(userId, caseRecord, workspace);
  if (!caseRecord || !workspace) throw new ConvexError("Unauthorized");
  return { userId, caseRecord, workspace };
}
