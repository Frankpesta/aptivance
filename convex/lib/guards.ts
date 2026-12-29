import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { appError } from "./errors";

type Ctx = QueryCtx | MutationCtx;

/** The token's subject is "<userId>|<sessionId>". */
async function identityIds(ctx: Ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const [user = "", session = ""] = identity.subject.split("|");
  return {
    userId: ctx.db.normalizeId("users", user),
    sessionId: ctx.db.normalizeId("sessions", session),
  };
}

/** Reads the person fresh each time, so a suspension or a new role takes effect at once. */
export async function getViewer(ctx: Ctx): Promise<Doc<"users"> | null> {
  const ids = await identityIds(ctx);
  const user = ids?.userId ? await ctx.db.get("users", ids.userId) : null;
  return user && user.status === "active" ? user : null;
}

/** Which of the person's sessions is asking. Used to keep it when the others end. */
export async function getViewerSessionId(ctx: Ctx): Promise<Id<"sessions"> | null> {
  return (await identityIds(ctx))?.sessionId ?? null;
}

export async function requireUser(ctx: Ctx): Promise<Doc<"users">> {
  const user = await getViewer(ctx);
  if (!user) throw appError("UNAUTHENTICATED", "Sign in to continue.");
  return user;
}

export async function requireAdmin(ctx: Ctx): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (user.role !== "admin") throw appError("FORBIDDEN", "This page is for Aptivance staff.");
  return user;
}

export async function requireOwner(ctx: Ctx): Promise<Doc<"users">> {
  const user = await requireAdmin(ctx);
  if (!user.isOwner) throw appError("FORBIDDEN", "Only the owner can do this.");
  return user;
}

/** The student's live access to a course. Checks the date as well as the status. */
export async function requireEnrollment(ctx: Ctx, courseId: Id<"courses">, now: number) {
  const user = await requireUser(ctx);
  const enrollment = await ctx.db
    .query("enrollments")
    .withIndex("by_user_course", (q) => q.eq("userId", user._id).eq("courseId", courseId))
    .order("desc")
    .first();
  const open =
    enrollment !== null &&
    (enrollment.status === "active" || enrollment.status === "completed") &&
    (enrollment.expiresAt === undefined || enrollment.expiresAt > now);
  if (!open) throw appError("NO_ACCESS", "Enrol to open this course.");
  return { user, enrollment };
}
