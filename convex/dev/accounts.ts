"use node";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";
import { signAccessToken } from "../auth/jwt";
import { hashPassword } from "../auth/passwords";
import { requireDevelopment } from "../lib/env";
import { role } from "../schema";

/**
 * Gives a sample person a password, so you can sign in as them:
 * pnpm exec convex run dev/accounts:setPassword '{"email":"owner@example.com","password":"..."}'
 */
export const setPassword = internalAction({
  args: { email: v.string(), password: v.string() },
  returns: v.null(),
  handler: async (ctx, { email, password }) => {
    requireDevelopment();
    await ctx.runMutation(internal.dev.testing.savePassword, {
      email,
      hash: await hashPassword(password),
    });
    return null;
  },
});

/** For browser tests. Only accepts their own addresses. */
export const addTestPerson = internalAction({
  args: { email: v.string(), name: v.string(), password: v.string(), role, isOwner: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { password, ...person }) => {
    requireDevelopment();
    await ctx.runMutation(internal.dev.testing.addTestPerson, {
      ...person,
      hash: await hashPassword(password),
    });
    return null;
  },
});

/** For the test that a token made for another service is refused. */
export const tokenFor = internalAction({
  args: { userId: v.string(), sessionId: v.string(), audience: v.string() },
  returns: v.string(),
  handler: async (_ctx, { userId, sessionId, audience }) => {
    requireDevelopment();
    return await signAccessToken(userId, sessionId, audience);
  },
});
