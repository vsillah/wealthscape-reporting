import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "./_generated/dataModel";
import type { QueryCtx, MutationCtx } from "./_generated/server";

// Use this server-side guard before any future case-scoped query or mutation.
// No public persistence functions or provider writes are registered in Phase 3.
export async function requireCaseOwner(ctx: QueryCtx | MutationCtx, caseId: Id<"cases">) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Unauthenticated");
  const caseRecord = await ctx.db.get(caseId);
  if (!caseRecord || caseRecord.ownerId !== userId) throw new ConvexError("Unauthorized");
  const workspace = await ctx.db.get(caseRecord.workspaceId);
  if (!workspace || workspace.ownerId !== userId) throw new ConvexError("Unauthorized");
  return { userId, caseRecord, workspace };
}
