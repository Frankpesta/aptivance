"use node";
import { createHash, timingSafeEqual } from "node:crypto";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { action, type ActionCtx } from "../_generated/server";
import {
  cleanName,
  emailProblem,
  nameProblem,
  normaliseEmail,
  passwordProblem,
} from "../lib/accounts";
import { isCommonPassword } from "../lib/commonPasswords";
import { requireEnv } from "../lib/env";
import { appError } from "../lib/errors";
import { clearTries, takeTry } from "../lib/rateLimits";
import { hashToken, newToken } from "../lib/tokens";
import { role } from "../schema";
import { signAccessToken } from "./jwt";
import { checkPassword, hashPassword } from "./passwords";

/** Sent by our own Next.js server only. It is what makes `ip` trustworthy. */
const fromServer = { serverSecret: v.string() };
const device = { userAgent: v.optional(v.string()) };

const signedIn = v.object({ sessionToken: v.string(), role });

function requireServer(secret: string) {
  const digest = (text: string) => createHash("sha256").update(text).digest();
  if (!timingSafeEqual(digest(secret), digest(requireEnv("AUTH_SERVER_SECRET")))) {
    throw appError("FORBIDDEN", "This can only be called by the website.");
  }
}

function checkInput(problem: string | null) {
  if (problem) throw appError("INVALID_INPUT", problem);
}

function checkNewPassword(password: string, email: string) {
  checkInput(passwordProblem(password, email));
  if (isCommonPassword(password)) {
    throw appError("INVALID_INPUT", "That password is easy to guess. Choose a different one.");
  }
}

export const signUp = action({
  args: {
    ...fromServer,
    ...device,
    ip: v.string(),
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  /** A null token means the email is already registered. Its owner has been sent a note. */
  returns: v.object({ sessionToken: v.union(v.string(), v.null()) }),
  handler: async (ctx, args): Promise<{ sessionToken: string | null }> => {
    requireServer(args.serverSecret);
    const email = normaliseEmail(args.email);
    checkInput(nameProblem(args.name) ?? emailProblem(email));
    checkNewPassword(args.password, email);
    await takeTry(ctx, "signUpIp", args.ip);
    const sessionToken = newToken();
    const { created } = await ctx.runMutation(internal.auth.internal.createStudent, {
      name: cleanName(args.name),
      email,
      passwordHash: await hashPassword(args.password),
      tokenHash: await hashToken(sessionToken),
      userAgent: args.userAgent,
    });
    return { sessionToken: created ? sessionToken : null };
  },
});

export const signIn = action({
  args: { ...fromServer, ...device, ip: v.string(), email: v.string(), password: v.string() },
  returns: signedIn,
  handler: async (ctx, args): Promise<{ sessionToken: string; role: "admin" | "student" }> => {
    requireServer(args.serverSecret);
    const email = normaliseEmail(args.email);
    await takeTry(ctx, "signInIp", args.ip);
    await takeTry(ctx, "signInEmail", email);
    const person = await ctx.runQuery(internal.auth.internal.credentials, { email });
    const { ok, outdated } = await checkPassword(args.password, person?.passwordHash ?? null);
    if (!person || !ok) {
      throw appError(
        "UNAUTHENTICATED",
        "That email and password do not match. Check both, or reset your password.",
      );
    }
    const sessionToken = newToken();
    await ctx.runMutation(internal.auth.internal.startSession, {
      userId: person.userId,
      tokenHash: await hashToken(sessionToken),
      userAgent: args.userAgent,
      upgradedHash: outdated ? await hashPassword(args.password) : undefined,
    });
    await clearTries(ctx, "signInEmail", email);
    return { sessionToken, role: person.role };
  },
});

export const refresh = action({
  args: { ...fromServer, sessionToken: v.string() },
  /** `sessionToken` is set only when it changed, about once a day. */
  returns: v.union(
    v.null(),
    v.object({ accessToken: v.string(), sessionToken: v.union(v.string(), v.null()) }),
  ),
  handler: async (
    ctx,
    args,
  ): Promise<{ accessToken: string; sessionToken: string | null } | null> => {
    requireServer(args.serverSecret);
    const next = newToken();
    const session = await ctx.runMutation(internal.auth.internal.refreshSession, {
      tokenHash: await hashToken(args.sessionToken),
      nextTokenHash: await hashToken(next),
    });
    if (!session) return null;
    return {
      accessToken: await signAccessToken(session.userId, session.sessionId),
      sessionToken: session.rotated ? next : null,
    };
  },
});

export const signOut = action({
  args: { ...fromServer, sessionToken: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    await ctx.runMutation(internal.auth.internal.endSession, {
      tokenHash: await hashToken(args.sessionToken),
    });
    return null;
  },
});

/** Answers the same way whether or not the email is known. */
export const requestReset = action({
  args: { ...fromServer, email: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    requireServer(args.serverSecret);
    const email = normaliseEmail(args.email);
    checkInput(emailProblem(email));
    await takeTry(ctx, "forgotEmail", email);
    await ctx.runMutation(internal.auth.internal.startReset, { email });
    return null;
  },
});

const linkArgs = { ...fromServer, ...device, token: v.string(), password: v.string() };

async function finishLink(
  ctx: ActionCtx,
  kind: "reset_password" | "admin_invite",
  args: { serverSecret: string; token: string; password: string; userAgent?: string },
  expired: string,
): Promise<{ sessionToken: string; role: "admin" | "student" }> {
  requireServer(args.serverSecret);
  const linkHash = await hashToken(args.token);
  const owner = await ctx.runQuery(internal.auth.internal.linkOwner, {
    tokenHash: linkHash,
    kind,
    now: Date.now(),
  });
  if (!owner) throw appError("NOT_FOUND", expired);
  checkNewPassword(args.password, owner.email);
  const sessionToken = newToken();
  const done = await ctx.runMutation(internal.auth.internal.setPasswordFromLink, {
    linkHash,
    kind,
    passwordHash: await hashPassword(args.password),
    tokenHash: await hashToken(sessionToken),
    userAgent: args.userAgent,
  });
  if (!done) throw appError("NOT_FOUND", expired);
  return { sessionToken, role: done.role };
}

export const resetPassword = action({
  args: linkArgs,
  returns: signedIn,
  handler: async (ctx, args): Promise<{ sessionToken: string; role: "admin" | "student" }> =>
    await finishLink(
      ctx,
      "reset_password",
      args,
      "This link has expired or was already used. Ask for a new one.",
    ),
});

export const acceptInvite = action({
  args: linkArgs,
  returns: signedIn,
  handler: async (ctx, args): Promise<{ sessionToken: string; role: "admin" | "student" }> =>
    await finishLink(
      ctx,
      "admin_invite",
      args,
      "This invitation has expired or was already used. Ask the owner to send it again.",
    ),
});

export const changePassword = action({
  args: { currentPassword: v.string(), newPassword: v.string() },
  returns: v.null(),
  handler: async (ctx, { currentPassword, newPassword }) => {
    const viewer = await ctx.runQuery(internal.auth.internal.viewer, {});
    if (!viewer) throw appError("UNAUTHENTICATED", "Sign in to continue.");
    await takeTry(ctx, "changePassword", viewer.userId);
    const { ok } = await checkPassword(currentPassword, viewer.passwordHash);
    if (!ok) throw appError("INVALID_INPUT", "Your current password is not right. Try it again.");
    checkNewPassword(newPassword, viewer.email);
    await ctx.runMutation(internal.auth.internal.replacePassword, {
      userId: viewer.userId,
      passwordHash: await hashPassword(newPassword),
      keepSession: viewer.sessionId,
    });
    return null;
  },
});
