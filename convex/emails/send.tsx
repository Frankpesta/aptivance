"use node";
import { v } from "convex/values";
import type { ReactElement } from "react";
import { render } from "react-email";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { internalAction, type ActionCtx } from "../_generated/server";
import AccountExists from "../../emails/AccountExists";
import AdminInvite from "../../emails/AdminInvite";
import PasswordChanged from "../../emails/PasswordChanged";
import ResetPassword from "../../emails/ResetPassword";
import VerifyEmail from "../../emails/VerifyEmail";
import { formatDate, formatTime } from "../../lib/format";
import { requireEnv } from "../lib/env";
import { hashToken, newToken } from "../lib/tokens";

// Each action takes an id only, and reads the rest when it runs.
// Links are made here, so an unhashed token is never stored as a function argument.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const toPerson = { userId: v.id("users") };

async function compose(email: ReactElement) {
  const [html, text] = await Promise.all([render(email), render(email, { plainText: true })]);
  return { html, text };
}

async function load(ctx: ActionCtx, userId: Id<"users">) {
  const person = await ctx.runQuery(internal.emails.queue.recipient, { userId });
  if (!person) return null;
  const { name, supportEmail, emailConfirmed } = person;
  const siteUrl = requireEnv("SITE_URL");
  return { emailConfirmed, firstName: name.split(" ")[0] ?? name, base: { siteUrl, supportEmail } };
}

export const verifyEmail = internalAction({
  args: toPerson,
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const to = await load(ctx, userId);
    if (!to || to.emailConfirmed) return null;
    const token = newToken();
    const link = `${to.base.siteUrl}/verify-email?token=${token}`;
    await ctx.runMutation(internal.emails.queue.sendLink, {
      ...(await compose(<VerifyEmail {...to.base} name={to.firstName} link={link} />)),
      subject: "Confirm your email for Aptivance",
      userId,
      kind: "verify_email",
      tokenHash: await hashToken(token),
      lasts: 24 * HOUR,
    });
    return null;
  },
});

export const resetPassword = internalAction({
  args: toPerson,
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const to = await load(ctx, userId);
    if (!to) return null;
    const token = newToken();
    const link = `${to.base.siteUrl}/reset-password?token=${token}`;
    await ctx.runMutation(internal.emails.queue.sendLink, {
      ...(await compose(<ResetPassword {...to.base} name={to.firstName} link={link} />)),
      subject: "Reset your Aptivance password",
      userId,
      kind: "reset_password",
      tokenHash: await hashToken(token),
      lasts: 30 * MINUTE,
    });
    return null;
  },
});

export const adminInvite = internalAction({
  args: toPerson,
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const to = await load(ctx, userId);
    if (!to) return null;
    const token = newToken();
    const link = `${to.base.siteUrl}/accept-invite?token=${token}`;
    await ctx.runMutation(internal.emails.queue.sendLink, {
      ...(await compose(<AdminInvite {...to.base} name={to.firstName} link={link} />)),
      subject: "You are invited to manage Aptivance",
      userId,
      kind: "admin_invite",
      tokenHash: await hashToken(token),
      lasts: 72 * HOUR,
    });
    return null;
  },
});

export const accountExists = internalAction({
  args: toPerson,
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const to = await load(ctx, userId);
    if (!to) return null;
    await ctx.runMutation(internal.emails.queue.send, {
      ...(await compose(<AccountExists {...to.base} name={to.firstName} />)),
      subject: "You already have an Aptivance account",
      userId,
      // At most one an hour, however often someone tries
      key: `exists:${userId}:${Math.floor(Date.now() / HOUR)}`,
    });
    return null;
  },
});

export const passwordChanged = internalAction({
  args: { ...toPerson, at: v.number() },
  returns: v.null(),
  handler: async (ctx, { userId, at }) => {
    const to = await load(ctx, userId);
    if (!to) return null;
    const when = `${formatDate(at)} at ${formatTime(at)}`;
    await ctx.runMutation(internal.emails.queue.send, {
      ...(await compose(<PasswordChanged {...to.base} name={to.firstName} when={when} />)),
      subject: "Your password was changed",
      userId,
      key: `pwchanged:${userId}:${at}`,
    });
    return null;
  },
});
