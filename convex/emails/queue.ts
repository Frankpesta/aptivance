import { v } from "convex/values";
import { components, internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import { internalMutation, internalQuery, type MutationCtx } from "../_generated/server";
import { isTestMode, requireEnv } from "../lib/env";
import { resend } from "./client";

const DAY = 24 * 60 * 60 * 1000;

const content = { subject: v.string(), html: v.string(), text: v.string() };
type Message = Record<"to" | "subject" | "html" | "text" | "key", string>;

/**
 * Hands one email to Resend. `key` makes a repeat harmless.
 * Outside production nothing leaves the building: it goes to the outbox, where a developer reads it.
 */
async function deliver(ctx: MutationCtx, { to, subject, html, text, key }: Message) {
  if (isTestMode()) {
    const sent = await ctx.db
      .query("devOutbox")
      .withIndex("by_key", (q) => q.eq("key", key))
      .first();
    if (!sent) await ctx.db.insert("devOutbox", { to, subject, text, key });
    return;
  }
  await resend.sendEmail(ctx, {
    from: requireEnv("EMAIL_FROM"),
    replyTo: [requireEnv("EMAIL_REPLY_TO")],
    to,
    subject,
    html,
    text,
    idempotencyKey: key,
  });
}

/** Who to write to, read when sending. Null when they should not get email. */
export const recipient = internalQuery({
  args: { userId: v.id("users") },
  returns: v.union(
    v.null(),
    v.object({
      name: v.string(),
      emailConfirmed: v.boolean(),
      supportEmail: v.string(),
    }),
  ),
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get("users", userId);
    if (!user || user.status !== "active" || user.emailBouncedAt !== undefined) return null;
    const settings = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .unique();
    return {
      name: user.name,
      emailConfirmed: user.emailVerifiedAt !== undefined,
      supportEmail: settings?.supportEmail ?? process.env.EMAIL_REPLY_TO ?? "support@example.com",
    };
  },
});

export const send = internalMutation({
  args: { ...content, userId: v.id("users"), key: v.string() },
  returns: v.null(),
  handler: async (ctx, { userId, ...email }) => {
    const user = await ctx.db.get("users", userId);
    if (user) await deliver(ctx, { ...email, to: user.email });
    return null;
  },
});

const KEY_PREFIX: Record<Doc<"authTokens">["kind"], string> = {
  verify_email: "verify",
  reset_password: "reset",
  admin_invite: "invite",
};

/** Saves the link's hash and queues its email together, so neither exists without the other. */
export const sendLink = internalMutation({
  args: {
    ...content,
    userId: v.id("users"),
    kind: v.union(
      v.literal("verify_email"),
      v.literal("reset_password"),
      v.literal("admin_invite"),
    ),
    tokenHash: v.string(),
    lasts: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, { userId, kind, tokenHash, lasts, ...email }) => {
    const user = await ctx.db.get("users", userId);
    if (!user) return null;
    if (kind !== "verify_email") {
      // Asking again cancels the last link
      const earlier = ctx.db
        .query("authTokens")
        .withIndex("by_user_kind", (q) => q.eq("userId", userId).eq("kind", kind));
      for await (const token of earlier) await ctx.db.delete("authTokens", token._id);
    }
    const tokenId = await ctx.db.insert("authTokens", {
      userId,
      kind,
      tokenHash,
      expiresAt: Date.now() + lasts,
    });
    await deliver(ctx, { ...email, to: user.email, key: `${KEY_PREFIX[kind]}:${tokenId}` });
    return null;
  },
});

/** Daily. Finished emails hold personal details and links, so they are not kept. */
export const cleanUp = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await ctx.scheduler.runAfter(0, components.resend.lib.cleanupOldEmails, {
      olderThan: 7 * DAY,
    });
    await ctx.scheduler.runAfter(0, components.resend.lib.cleanupAbandonedEmails, {
      olderThan: 28 * DAY,
    });
    const old = await ctx.db
      .query("devOutbox")
      .withIndex("by_creation_time", (q) => q.lt("_creationTime", Date.now() - 7 * DAY))
      .take(200);
    for (const email of old) await ctx.db.delete("devOutbox", email._id);
    if (old.length === 200) await ctx.scheduler.runAfter(0, internal.emails.queue.cleanUp, {});
    return null;
  },
});
