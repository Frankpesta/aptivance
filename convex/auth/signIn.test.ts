// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import { hashToken } from "../lib/tokens";
import {
  newBackend,
  PASSWORD,
  SERVER,
  signUp,
  stubAuthEnv,
  tokenFromEmail,
  type TestBackend,
} from "../test.setup";
import { checkPassword, hashPassword } from "./passwords";

const EMAIL = "tunde@example.com";
const MINUTE = 60 * 1000;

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

describe("signing up", () => {
  it("signs the person in at once and emails a confirmation link", async () => {
    const session = await newSession();
    expect(await refresh(session)).toMatchObject({ sessionToken: null });
    const token = await tokenFromEmail(t, EMAIL, "verify-email");
    await t.mutation(api.auth.account.confirmEmail, { token });
    // Opening it twice is fine
    await t.mutation(api.auth.account.confirmEmail, { token });
    const user = await t.run((ctx) => ctx.db.query("users").first());
    expect(user?.emailVerifiedAt).toBeTypeOf("number");
  });

  it("creates a student whatever role is asked for", async () => {
    // Convex refuses arguments that are not declared, so the extra field cannot even arrive
    const args = {
      serverSecret: SERVER,
      ip: "1.1.1.1",
      name: "Sly Person",
      email: "sly@example.com",
      password: PASSWORD,
      role: "admin",
      isOwner: true,
    };
    await expect(t.action(api.auth.node.signUp, args)).rejects.toThrow();
    await signUp(t, "sly@example.com");
    const user = await t.run((ctx) => ctx.db.query("users").first());
    expect(user).toMatchObject({ role: "student", isOwner: false });
  });

  it("changes nothing for a known email, and tells its owner once an hour", async () => {
    await newSession();
    expect(await signUp(t, " TUNDE@example.com ")).toBeNull();
    expect(await signUp(t, EMAIL)).toBeNull();
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const { users, sessions, notes } = await t.run(async (ctx) => ({
      users: await ctx.db.query("users").collect(),
      sessions: await ctx.db.query("sessions").collect(),
      notes: (await ctx.db.query("devOutbox").collect()).filter((e) =>
        e.subject.startsWith("You already"),
      ),
    }));
    expect(users).toHaveLength(1);
    expect(sessions).toHaveLength(1);
    expect(notes).toHaveLength(1);
  });

  it("refuses weak passwords", async () => {
    for (const password of ["short", "password1234", "aaaaaaaaaaaa", "tunde-is-great"]) {
      await expect(
        t.action(api.auth.node.signUp, {
          serverSecret: SERVER,
          ip: "1.1.1.1",
          name: "Tunde Bakare",
          email: EMAIL,
          password,
        }),
      ).rejects.toMatchObject(code("INVALID_INPUT"));
    }
  });
});

describe("signing in", () => {
  it("gives the same answer for a wrong password and an unknown email", async () => {
    await newSession();
    const wrong = await signIn("not the password").catch((e: unknown) => e);
    const unknown = await signIn(PASSWORD, "nobody@example.com").catch((e: unknown) => e);
    expect(wrong).toMatchObject(code("UNAUTHENTICATED"));
    expect((unknown as { data: unknown }).data).toEqual((wrong as { data: unknown }).data);
    expect(await signIn(PASSWORD)).toMatchObject({ role: "student" });
  });

  it("stops guessing after five tries, then lets the person in later", async () => {
    await newSession();
    for (let i = 0; i < 5; i++) {
      await expect(signIn("wrong password", EMAIL, `9.9.9.${i}`)).rejects.toMatchObject(
        code("UNAUTHENTICATED"),
      );
    }
    await expect(signIn(PASSWORD, EMAIL, "9.9.9.9")).rejects.toMatchObject(code("RATE_LIMITED"));
    later(15 * MINUTE + 1);
    expect(await signIn(PASSWORD)).toMatchObject({ role: "student" });
  });

  it("refuses callers without the server secret", async () => {
    await expect(
      t.action(api.auth.node.signIn, {
        serverSecret: "guess",
        ip: "1.1.1.1",
        email: EMAIL,
        password: PASSWORD,
      }),
    ).rejects.toMatchObject(code("FORBIDDEN"));
  });

  it("stores hashes only", async () => {
    const session = await newSession();
    await askForReset();
    const stored = await t.run(async (ctx) =>
      JSON.stringify([
        await ctx.db.query("sessions").collect(),
        await ctx.db.query("passwords").collect(),
        await ctx.db.query("authTokens").collect(),
      ]),
    );
    expect(stored).toContain(await hashToken(session));
    expect(stored).not.toContain(session);
    expect(stored).not.toContain(PASSWORD);
  });

  it("notices a password stored with an older cost", async () => {
    const hash = await hashPassword(PASSWORD);
    expect(await checkPassword(PASSWORD, hash)).toEqual({ ok: true, outdated: false });
    expect(await checkPassword(PASSWORD, null)).toMatchObject({ ok: false });
    const { scryptSync } = await import("node:crypto");
    const salt = Buffer.alloc(16, 1);
    const weak = scryptSync(PASSWORD, salt, 64, { N: 1024, r: 8, p: 1 });
    const old = `scrypt$1024$8$1$${salt.toString("base64url")}$${weak.toString("base64url")}`;
    expect(await checkPassword(PASSWORD, old)).toEqual({ ok: true, outdated: true });
  });
});
