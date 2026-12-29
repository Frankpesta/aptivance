import { v } from "convex/values";
import { internal } from "../_generated/api";
import { mutation, query } from "../_generated/server";
import { cleanName, nameProblem, phoneProblem, searchTextFor } from "../lib/accounts";
import { COUNTRY_CODES } from "../lib/countries";
import { appError } from "../lib/errors";
import { getViewer, getViewerSessionId, requireUser } from "../lib/guards";
import { takeTry } from "../lib/rateLimits";
import { hashToken } from "../lib/tokens";
import { role } from "../schema";
import { revokeSessions } from "./internal";

export const me = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      name: v.string(),
      email: v.string(),
      role,
      isOwner: v.boolean(),
      emailConfirmed: v.boolean(),
      emailBounced: v.boolean(),
      phone: v.union(v.string(), v.null()),
      country: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    const user = await getViewer(ctx);
    if (!user) return null;
    return {
      name: user.name,
      email: user.email,
      role: user.role,
      isOwner: user.isOwner,
      emailConfirmed: user.emailVerifiedAt !== undefined,
      emailBounced: user.emailBouncedAt !== undefined,
      phone: user.phone ?? null,
      country: user.country ?? null,
    };
  },
});

/** An empty phone or country clears it. Both are optional. */
export const updateProfile = mutation({
  args: { name: v.string(), phone: v.string(), country: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const phone = args.phone.trim();
    const problem = nameProblem(args.name) ?? (phone === "" ? null : phoneProblem(phone));
    if (problem) throw appError("INVALID_INPUT", problem);
    if (args.country !== "" && !COUNTRY_CODES.includes(args.country)) {
      throw appError("INVALID_INPUT", "Choose a country from the list.");
    }
    const name = cleanName(args.name);
    await ctx.db.patch("users", user._id, {
      name,
      searchText: searchTextFor(name, user.email),
      phone: phone || undefined,
      country: args.country || undefined,
    });
    return null;
  },
});

export const resendVerification = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.emailVerifiedAt !== undefined) return null;
    await takeTry(ctx, "resendVerification", user._id);
    await ctx.scheduler.runAfter(0, internal.emails.send.verifyEmail, { userId: user._id });
    return null;
  },
});

/** Anyone with the link, signed in or not. Opening the same link twice is not an error. */
export const confirmEmail = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    const tokenHash = await hashToken(args.token);
    const token = await ctx.db
      .query("authTokens")
      .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    const user = token?.kind === "verify_email" ? await ctx.db.get("users", token.userId) : null;
    if (token && user) {
      if (user.emailVerifiedAt !== undefined) return null;
      if (token.usedAt === undefined && token.expiresAt > now) {
        await ctx.db.patch("authTokens", token._id, { usedAt: now });
        await ctx.db.patch("users", user._id, { emailVerifiedAt: now });
        return null;
      }
    }
    throw appError("NOT_FOUND", "This link has expired. Sign in and ask for a new one.");
  },
});

export const signOutOthers = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    await revokeSessions(ctx, user._id, await getViewerSessionId(ctx));
    return null;
  },
});
