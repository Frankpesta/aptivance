import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "../_generated/server";
import { searchTextFor } from "../lib/accounts";
import { getViewer, getViewerSessionId } from "../lib/guards";
import { role } from "../schema";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
export const SESSION_LASTS = 30 * DAY;
const ROTATE_AFTER = DAY;
/** Two tabs can refresh together, so the last token still works for this long. */
const PREVIOUS_TOKEN_GRACE = MINUTE;

const linkKind = v.union(v.literal("reset_password"), v.literal("admin_invite"));

export async function findByEmail(ctx: QueryCtx | MutationCtx, email: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
}

export async function findPassword(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  return await ctx.db
    .query("passwords")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique();
}

async function savePassword(ctx: MutationCtx, userId: Id<"users">, hash: string) {
  const existing = await findPassword(ctx, userId);
  const updatedAt = Date.now();
  if (existing) await ctx.db.patch("passwords", existing._id, { hash, updatedAt });
  else await ctx.db.insert("passwords", { userId, hash, updatedAt });
}

async function openSession(
  ctx: MutationCtx,
  userId: Id<"users">,
  tokenHash: string,
  userAgent: string | undefined,
) {
  const now = Date.now();
  await ctx.db.patch("users", userId, { lastSeenAt: now });
  return await ctx.db.insert("sessions", {
    userId,
    tokenHash,
    rotatedAt: now,
    expiresAt: now + SESSION_LASTS,
    userAgent: userAgent?.slice(0, 300),
  });
}

/** Ends the person's sessions, except the one to keep. */
export async function revokeSessions(
  ctx: MutationCtx,
  userId: Id<"users">,
  keep: Id<"sessions"> | null = null,
) {
  const now = Date.now();
  const sessions = ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", userId));
  for await (const session of sessions) {
    if (session._id !== keep && session.revokedAt === undefined) {
      await ctx.db.patch("sessions", session._id, { revokedAt: now });
    }
  }
}

/** For actions, which have no database of their own. */
export const viewer = internalQuery({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      userId: v.id("users"),
      sessionId: v.union(v.id("sessions"), v.null()),
      email: v.string(),
      passwordHash: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    const user = await getViewer(ctx);
    if (!user) return null;
    return {
      userId: user._id,
      sessionId: await getViewerSessionId(ctx),
      email: user.email,
      passwordHash: (await findPassword(ctx, user._id))?.hash ?? null,
    };
  },
});

export const credentials = internalQuery({
  args: { email: v.string() },
  returns: v.union(v.null(), v.object({ userId: v.id("users"), role, passwordHash: v.string() })),
  handler: async (ctx, { email }) => {
    const user = await findByEmail(ctx, email);
    if (!user || user.status !== "active") return null;
    const password = await findPassword(ctx, user._id);
    return password ? { userId: user._id, role: user.role, passwordHash: password.hash } : null;
  },
});

export const startSession = internalMutation({
  args: {
    userId: v.id("users"),
    tokenHash: v.string(),
    userAgent: v.optional(v.string()),
    /** Set when the stored password used an older cost. */
    upgradedHash: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { userId, tokenHash, userAgent, upgradedHash }) => {
    if (upgradedHash) await savePassword(ctx, userId, upgradedHash);
    await openSession(ctx, userId, tokenHash, userAgent);
    return null;
  },
});

/** Always a student. A known email changes nothing except sending its owner a note. */
export const createStudent = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    tokenHash: v.string(),
    userAgent: v.optional(v.string()),
  },
  returns: v.object({ created: v.boolean() }),
  handler: async (ctx, { name, email, passwordHash, tokenHash, userAgent }) => {
    const existing = await findByEmail(ctx, email);
    if (existing) {
      await ctx.scheduler.runAfter(0, internal.emails.send.accountExists, {
        userId: existing._id,
      });
      return { created: false };
    }
    const userId = await ctx.db.insert("users", {
      name,
      email,
      searchText: searchTextFor(name, email),
      role: "student",
      isOwner: false,
      status: "active",
    });
    await savePassword(ctx, userId, passwordHash);
    await openSession(ctx, userId, tokenHash, userAgent);
    await ctx.scheduler.runAfter(0, internal.emails.send.verifyEmail, { userId });
    return { created: true };
  },
});

export const refreshSession = internalMutation({
  args: { tokenHash: v.string(), nextTokenHash: v.string() },
  returns: v.union(
    v.null(),
    v.object({ userId: v.id("users"), sessionId: v.id("sessions"), rotated: v.boolean() }),
  ),
  handler: async (ctx, { tokenHash, nextTokenHash }) => {
    const now = Date.now();
    const usable = (s: Doc<"sessions">) => s.revokedAt === undefined && s.expiresAt > now;

    let session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    let rotated = false;

    if (session) {
      if (!usable(session)) return null;
    } else {
      session = await ctx.db
        .query("sessions")
        .withIndex("by_previous_token", (q) => q.eq("previousTokenHash", tokenHash))
        .unique();
      if (!session || !usable(session)) return null;
      if (now - session.rotatedAt > PREVIOUS_TOKEN_GRACE) {
        // Someone is using a token that was replaced a while ago. Treat it as stolen
        await ctx.db.patch("sessions", session._id, { revokedAt: now });
        return null;
      }
    }

    const user = await ctx.db.get("users", session.userId);
    if (!user || user.status !== "active") return null;

    if (session.tokenHash === tokenHash && now - session.rotatedAt > ROTATE_AFTER) {
      await ctx.db.patch("sessions", session._id, {
        tokenHash: nextTokenHash,
        previousTokenHash: tokenHash,
        rotatedAt: now,
        expiresAt: now + SESSION_LASTS,
      });
      await ctx.db.patch("users", user._id, { lastSeenAt: now });
      rotated = true;
    }
    return { userId: user._id, sessionId: session._id, rotated };
  },
});

export const endSession = internalMutation({
  args: { tokenHash: v.string() },
  returns: v.null(),
  handler: async (ctx, { tokenHash }) => {
    const session =
      (await ctx.db
        .query("sessions")
        .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
        .unique()) ??
      (await ctx.db
        .query("sessions")
        .withIndex("by_previous_token", (q) => q.eq("previousTokenHash", tokenHash))
        .unique());
    if (session && session.revokedAt === undefined) {
      await ctx.db.patch("sessions", session._id, { revokedAt: Date.now() });
    }
    return null;
  },
});

/** Sends a link only to someone who already has a password. An invited admin uses the invitation. */
export const startReset = internalMutation({
  args: { email: v.string() },
  returns: v.null(),
  handler: async (ctx, { email }) => {
    const user = await findByEmail(ctx, email);
    if (user && user.status === "active" && (await findPassword(ctx, user._id))) {
      await ctx.scheduler.runAfter(0, internal.emails.send.resetPassword, { userId: user._id });
    }
    return null;
  },
});

async function findLiveLink(
  ctx: QueryCtx | MutationCtx,
  tokenHash: string,
  kind: Doc<"authTokens">["kind"],
  now: number,
) {
  const token = await ctx.db
    .query("authTokens")
    .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  if (!token || token.kind !== kind || token.usedAt !== undefined || token.expiresAt <= now) {
    return null;
  }
  const user = await ctx.db.get("users", token.userId);
  return user && user.status === "active" ? { token, user } : null;
}

/** Whose link this is, so the new password can be checked against their email. */
export const linkOwner = internalQuery({
  args: { tokenHash: v.string(), kind: linkKind, now: v.number() },
  returns: v.union(v.null(), v.object({ email: v.string() })),
  handler: async (ctx, { tokenHash, kind, now }) => {
    const found = await findLiveLink(ctx, tokenHash, kind, now);
    return found ? { email: found.user.email } : null;
  },
});

/** Uses up the link, saves the password, ends every session and starts a new one. All or nothing. */
export const setPasswordFromLink = internalMutation({
  args: {
    linkHash: v.string(),
    kind: linkKind,
    passwordHash: v.string(),
    tokenHash: v.string(),
    userAgent: v.optional(v.string()),
  },
  returns: v.union(v.null(), v.object({ role })),
  handler: async (ctx, { linkHash, kind, passwordHash, tokenHash, userAgent }) => {
    const now = Date.now();
    const found = await findLiveLink(ctx, linkHash, kind, now);
    if (!found) return null;
    const { token, user } = found;
    await ctx.db.patch("authTokens", token._id, { usedAt: now });
    await savePassword(ctx, user._id, passwordHash);
    // The link proves they own the address
    if (!user.emailVerifiedAt) await ctx.db.patch("users", user._id, { emailVerifiedAt: now });
    await revokeSessions(ctx, user._id);
    await openSession(ctx, user._id, tokenHash, userAgent);
    if (kind === "reset_password") {
      await ctx.scheduler.runAfter(0, internal.emails.send.passwordChanged, {
        userId: user._id,
        at: now,
      });
    }
    return { role: user.role };
  },
});

export const replacePassword = internalMutation({
  args: {
    userId: v.id("users"),
    passwordHash: v.string(),
    keepSession: v.union(v.id("sessions"), v.null()),
  },
  returns: v.null(),
  handler: async (ctx, { userId, passwordHash, keepSession }) => {
    await savePassword(ctx, userId, passwordHash);
    await revokeSessions(ctx, userId, keepSession);
    await ctx.scheduler.runAfter(0, internal.emails.send.passwordChanged, {
      userId,
      at: Date.now(),
    });
    return null;
  },
});

const CLEAN_UP_BATCH = 200;

/** Daily. Deletes expired sessions and links, a batch at a time. */
export const cleanUp = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const now = Date.now();
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_expiry", (q) => q.lt("expiresAt", now))
      .take(CLEAN_UP_BATCH);
    for (const session of sessions) await ctx.db.delete("sessions", session._id);
    const tokens = await ctx.db
      .query("authTokens")
      .withIndex("by_expiry", (q) => q.lt("expiresAt", now))
      .take(CLEAN_UP_BATCH);
    for (const token of tokens) await ctx.db.delete("authTokens", token._id);
    if (sessions.length === CLEAN_UP_BATCH || tokens.length === CLEAN_UP_BATCH) {
      await ctx.scheduler.runAfter(0, internal.auth.internal.cleanUp, {});
    }
    return null;
  },
});
