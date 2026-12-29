// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "../_generated/api";
import { hashToken } from "../lib/tokens";
import {
  addPerson,
  newBackend,
  PASSWORD,
  SERVER,
  signUp,
  stubAuthEnv,
  tokenFromEmail,
  type TestBackend,
} from "../test.setup";

const EMAIL = "tunde@example.com";
const NEW_PASSWORD = "eight quiet rivers";
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

let t: TestBackend;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  await stubAuthEnv();
  t = newBackend();
});

afterEach(async () => {
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const later = (ms: number) => vi.setSystemTime(Date.now() + ms);
const refresh = (sessionToken: string) =>
  t.action(api.auth.node.refresh, { serverSecret: SERVER, sessionToken });
const signIn = (password: string, email = EMAIL, ip = "1.1.1.1") =>
  t.action(api.auth.node.signIn, { serverSecret: SERVER, ip, email, password });
const reset = (token: string, password = NEW_PASSWORD) =>
  t.action(api.auth.node.resetPassword, { serverSecret: SERVER, token, password });

async function newSession(): Promise<string> {
  const token = await signUp(t, EMAIL);
  if (!token) throw new Error("Sign-up started no session");
  return token;
}

async function askForReset(): Promise<string> {
  await t.action(api.auth.node.requestReset, { serverSecret: SERVER, email: EMAIL });
  return await tokenFromEmail(t, EMAIL, "reset-password");
}

const code = (value: string) => ({ data: { code: value } });

describe("resetting a password", () => {
  it("works once, then the link fails", async () => {
    await newSession();
    const token = await askForReset();
    expect(await reset(token)).toMatchObject({ role: "student" });
    await expect(reset(token)).rejects.toMatchObject(code("NOT_FOUND"));
    expect(await signIn(NEW_PASSWORD)).toMatchObject({ role: "student" });
    await expect(signIn(PASSWORD)).rejects.toMatchObject(code("UNAUTHENTICATED"));
  });

  it("fails after 30 minutes", async () => {
    await newSession();
    const token = await askForReset();
    later(30 * MINUTE + 1);
    await expect(reset(token)).rejects.toMatchObject(code("NOT_FOUND"));
  });

  it("cancels the earlier link when asked again", async () => {
    await newSession();
    const first = await askForReset();
    const second = await askForReset();
    await expect(reset(first)).rejects.toMatchObject(code("NOT_FOUND"));
    expect(await reset(second)).toMatchObject({ role: "student" });
  });

  it("ends the other sessions and confirms the email", async () => {
    const old = await newSession();
    const { sessionToken } = await reset(await askForReset());
    expect(await refresh(old)).toBeNull();
    expect(await refresh(sessionToken)).not.toBeNull();
    const user = await t.run((ctx) => ctx.db.query("users").first());
    expect(user?.emailVerifiedAt).toBeTypeOf("number");
  });

  it("says nothing about whether the email is known", async () => {
    const answer = await t.action(api.auth.node.requestReset, {
      serverSecret: SERVER,
      email: "nobody@example.com",
    });
    expect(answer).toBeNull();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await t.run((ctx) => ctx.db.query("devOutbox").collect())).toHaveLength(0);
  });
});

describe("sessions", () => {
  it("accepts two refreshes at once, then treats a late old token as stolen", async () => {
    const first = await newSession();
    later(DAY + 1);
    const [a, b] = await Promise.all([refresh(first), refresh(first)]);
    // Exactly one of them replaced the token. The other keeps the cookie that one set
    const replaced = [a?.sessionToken, b?.sessionToken].filter(Boolean);
    expect(a?.accessToken).toBeTruthy();
    expect(b?.accessToken).toBeTruthy();
    expect(replaced).toHaveLength(1);

    later(61 * 1000);
    expect(await refresh(first)).toBeNull();
    expect(await refresh(replaced[0]!)).toBeNull();
  });

  it("ends after 30 days without use", async () => {
    const session = await newSession();
    later(30 * DAY + 1);
    expect(await refresh(session)).toBeNull();
  });

  it("ends on sign out", async () => {
    const sessionToken = await newSession();
    await t.action(api.auth.node.signOut, { serverSecret: SERVER, sessionToken });
    expect(await refresh(sessionToken)).toBeNull();
  });

  it("refuses a suspended person while their token is still good", async () => {
    const { as, userId } = await addPerson(t, "student");
    const profile = { name: "Test Person", phone: "", country: "" };
    await as.mutation(api.auth.account.updateProfile, profile);
    await t.run((ctx) => ctx.db.patch("users", userId, { status: "suspended" }));
    expect(await as.query(api.auth.account.me, {})).toBeNull();
    await expect(as.mutation(api.auth.account.updateProfile, profile)).rejects.toMatchObject(
      code("UNAUTHENTICATED"),
    );
  });

  it("keeps this session and ends the rest when the password changes", async () => {
    const other = await newSession();
    const { sessionToken: mine } = await signIn(PASSWORD);
    const session = await t.run(async (ctx) => {
      const tokenHash = await hashToken(mine);
      return await ctx.db
        .query("sessions")
        .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
        .unique();
    });
    const as = t.withIdentity({ subject: `${session!.userId}|${session!._id}` });
    await expect(
      as.action(api.auth.node.changePassword, {
        currentPassword: "wrong password",
        newPassword: NEW_PASSWORD,
      }),
    ).rejects.toMatchObject(code("INVALID_INPUT"));
    await as.action(api.auth.node.changePassword, {
      currentPassword: PASSWORD,
      newPassword: NEW_PASSWORD,
    });
    expect(await refresh(other)).toBeNull();
    expect(await refresh(mine)).not.toBeNull();
  });

  it("clears out expired sessions and links", async () => {
    await newSession();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    later(31 * DAY);
    await t.mutation(internal.auth.internal.cleanUp, {});
    const left = await t.run(async (ctx) => [
      ...(await ctx.db.query("sessions").collect()),
      ...(await ctx.db.query("authTokens").collect()),
    ]);
    expect(left).toHaveLength(0);
  });
});
