import rateLimiter from "@convex-dev/rate-limiter/test";
import { convexTest } from "convex-test";
import { exportPKCS8, generateKeyPair } from "jose";
import { vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

// Every function file, for convex-test. It has to sit beside _generated for the paths to match.
export const modules = import.meta.glob("./**/*.{ts,tsx}");

export type TestBackend = ReturnType<typeof newBackend>;

/** An empty backend with the rate limiter in place. */
export function newBackend() {
  const t = convexTest(schema, modules);
  rateLimiter.register(t);
  return t;
}

export const SERVER = "test-server-secret";
export const PASSWORD = "seven brown goats";

/** The settings sign-in needs. Undo with vi.unstubAllEnvs(). */
export async function stubAuthEnv() {
  const { privateKey } = await generateKeyPair("ES256", { extractable: true });
  const pem = await exportPKCS8(privateKey);
  vi.stubEnv("AUTH_SERVER_SECRET", SERVER);
  vi.stubEnv("SITE_URL", "http://localhost:3000");
  vi.stubEnv("JWT_KID", "test");
  vi.stubEnv("JWT_PRIVATE_KEY", pem.replace(/-----[^-]+-----|\s/g, ""));
  vi.stubEnv("EMAIL_TEST_MODE", "true");
}

/** Adds a person without going through sign-up, and gives a client signed in as them. */
export async function addPerson(
  t: TestBackend,
  role: "student" | "admin",
  { isOwner = false }: { isOwner?: boolean } = {},
) {
  const email = `${role}${isOwner ? "-owner" : ""}@example.com`;
  const { userId, sessionId } = await t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", {
      email,
      name: "Test Person",
      searchText: `Test Person ${email}`,
      role,
      isOwner,
      status: "active",
    });
    const sessionId = await ctx.db.insert("sessions", {
      userId,
      tokenHash: `hash-${email}`,
      rotatedAt: Date.now(),
      expiresAt: Date.now() + 1_000_000,
    });
    return { userId, sessionId };
  });
  return { userId, sessionId, as: t.withIdentity({ subject: `${userId}|${sessionId}` }) };
}

export async function signUp(t: TestBackend, email = "tunde@example.com", ip = "1.1.1.1") {
  const { sessionToken } = await t.action(api.auth.node.signUp, {
    serverSecret: SERVER,
    ip,
    name: "Tunde Bakare",
    email,
    password: PASSWORD,
  });
  return sessionToken;
}

/** The token in the newest email of this kind. Runs the emails that are waiting first. */
export async function tokenFromEmail(t: TestBackend, to: string, path: string): Promise<string> {
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const emails = await t.run(
    async (ctx) =>
      await ctx.db
        .query("devOutbox")
        .withIndex("by_to", (q) => q.eq("to", to))
        .order("desc")
        .collect(),
  );
  for (const { text } of emails) {
    const token = new RegExp(`/${path}\\?token=([0-9a-f]{64})`).exec(text)?.[1];
    if (token) return token;
  }
  throw new Error(`No ${path} email for ${to}`);
}
