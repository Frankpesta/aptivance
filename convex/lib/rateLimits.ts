import { HOUR, MINUTE, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "../_generated/api";
import type { ActionCtx, MutationCtx } from "../_generated/server";
import { appError } from "./errors";

const LIMITS = {
  signInEmail: { kind: "fixed window", rate: 5, period: 15 * MINUTE },
  signInIp: { kind: "fixed window", rate: 30, period: 15 * MINUTE },
  signUpIp: { kind: "fixed window", rate: 10, period: HOUR },
  forgotEmail: { kind: "fixed window", rate: 3, period: HOUR },
  resendVerification: { kind: "fixed window", rate: 3, period: HOUR },
  changePassword: { kind: "fixed window", rate: 5, period: 15 * MINUTE },
} as const;

const limiter = new RateLimiter(components.rateLimiter, LIMITS);

type LimitName = keyof typeof LIMITS;

/** Counts one try, and refuses it when there have been too many. */
export async function takeTry(ctx: MutationCtx | ActionCtx, name: LimitName, key: string) {
  const { ok } = await limiter.limit(ctx, name, { key });
  if (ok) return;
  const wait = LIMITS[name].period === HOUR ? "an hour" : "15 minutes";
  throw appError("RATE_LIMITED", `Too many tries. Wait ${wait}, then try again.`);
}

/** A correct password clears the count, so signing in often never locks anyone out. */
export async function clearTries(ctx: MutationCtx | ActionCtx, name: LimitName, key: string) {
  await limiter.reset(ctx, name, { key });
}
