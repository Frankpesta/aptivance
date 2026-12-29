import { ConvexHttpClient } from "convex/browser";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { api } from "@/convex/_generated/api";
import { readAppError, type ErrorCode } from "@/convex/lib/errors";
import { isAllowedOrigin } from "@/lib/allowed-origin";
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session-cookie";

// The only place the session cookie is set or cleared. Never log a body, a password or a token here.

const text = z.string().max(1000);
const linkBody = z.object({ token: z.string().regex(/^[0-9a-f]{64}$/), password: text });

const STATUS: Partial<Record<ErrorCode, number>> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
};

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function refuse(status: number, code: ErrorCode | "UNAVAILABLE", message: string) {
  return reply({ code, message }, status);
}

type Call = {
  convex: ConvexHttpClient;
  body: unknown;
  /** Vercel sets this header itself, so a visitor cannot choose their own address */
  ip: string;
  serverSecret: string;
  userAgent: string | undefined;
};

async function keepSession(sessionToken: string) {
  (await cookies()).set(SESSION_COOKIE, sessionToken, SESSION_COOKIE_OPTIONS);
}

const handlers: Record<string, (call: Call) => Promise<NextResponse>> = {
  "sign-up": async ({ convex, body, ip, serverSecret, userAgent }) => {
    // Unknown fields, such as a role, are dropped here and refused by Convex
    const input = z.object({ name: text, email: text, password: text }).parse(body);
    const { sessionToken } = await convex.action(api.auth.node.signUp, {
      ...input,
      ip,
      serverSecret,
      userAgent,
    });
    if (sessionToken === null) return reply({ status: "check_email" });
    await keepSession(sessionToken);
    return reply({ status: "signed_in", role: "student" });
  },

  "sign-in": async ({ convex, body, ip, serverSecret, userAgent }) => {
    const input = z.object({ email: text, password: text }).parse(body);
    const session = await convex.action(api.auth.node.signIn, {
      ...input,
      ip,
      serverSecret,
      userAgent,
    });
    await keepSession(session.sessionToken);
    return reply({ status: "signed_in", role: session.role });
  },

  token: async ({ convex, serverSecret }) => {
    const jar = await cookies();
    const sessionToken = jar.get(SESSION_COOKIE)?.value;
    // Being signed out is an ordinary answer here, not an error
    if (!sessionToken) return reply({ accessToken: null });
    const session = await convex.action(api.auth.node.refresh, { serverSecret, sessionToken });
    if (!session) {
      jar.delete({ name: SESSION_COOKIE, ...SESSION_COOKIE_OPTIONS });
      return reply({ accessToken: null });
    }
    if (session.sessionToken) await keepSession(session.sessionToken);
    return reply({ accessToken: session.accessToken });
  },

  "sign-out": async ({ convex, serverSecret }) => {
    const jar = await cookies();
    const sessionToken = jar.get(SESSION_COOKIE)?.value;
    if (sessionToken) await convex.action(api.auth.node.signOut, { serverSecret, sessionToken });
    jar.delete({ name: SESSION_COOKIE, ...SESSION_COOKIE_OPTIONS });
    return reply({ status: "signed_out" });
  },

  forgot: async ({ convex, body, serverSecret }) => {
    const input = z.object({ email: text }).parse(body);
    await convex.action(api.auth.node.requestReset, { ...input, serverSecret });
    return reply({ status: "check_email" });
  },

  reset: async ({ convex, body, serverSecret, userAgent }) => {
    const input = linkBody.parse(body);
    const session = await convex.action(api.auth.node.resetPassword, {
      ...input,
      serverSecret,
      userAgent,
    });
    await keepSession(session.sessionToken);
    return reply({ status: "signed_in", role: session.role });
  },

  "accept-invite": async ({ convex, body, serverSecret, userAgent }) => {
    const input = linkBody.parse(body);
    const session = await convex.action(api.auth.node.acceptInvite, {
      ...input,
      serverSecret,
      userAgent,
    });
    await keepSession(session.sessionToken);
    return reply({ status: "signed_in", role: session.role });
  },

  "verify-email": async ({ convex, body }) => {
    const { token } = z.object({ token: text }).parse(body);
    await convex.mutation(api.auth.account.confirmEmail, { token });
    return reply({ status: "confirmed" });
  },
};

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string[] }> },
) {
  if (!isAllowedOrigin(request.headers.get("origin"), process.env)) {
    return refuse(403, "FORBIDDEN", "This request did not come from our website.");
  }
  const name = (await params).action.join("/");
  const handler = Object.hasOwn(handlers, name) ? handlers[name] : undefined;
  if (!handler) return refuse(404, "NOT_FOUND", "There is nothing at this address.");

  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  const serverSecret = process.env.AUTH_SERVER_SECRET;
  try {
    if (!url || !serverSecret) throw new Error("Sign-in is not set up on this server.");
    return await handler({
      convex: new ConvexHttpClient(url, { logger: false }),
      body: await request.json().catch(() => null),
      ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown",
      serverSecret,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return refuse(
        400,
        "INVALID_INPUT",
        "Something in the form is missing. Check it and try again.",
      );
    }
    const known = readAppError(error);
    if (known) return refuse(STATUS[known.code] ?? 400, known.code, known.message);
    console.error(`Auth handler "${name}" failed:`, error instanceof Error ? error.message : "");
    return refuse(
      503,
      "UNAVAILABLE",
      "We could not reach Aptivance. Wait a moment, then try again.",
    );
  }
}
