# Custom authentication

Covers FR-AUTH-1 to FR-AUTH-5 and NFR-4. No auth library. Email and password only.

## How it works

Two credentials do two jobs:

| | Session token | Access token |
|---|---|---|
| What | 32 random bytes | ES256 JWT |
| Lives in | `httpOnly` cookie on our domain | Browser memory only |
| Lasts | 30 days, extended by use | 10 minutes |
| Seen by | Our Next.js route handlers | Convex |
| If stolen | Can be revoked | Expires quickly, and every guard re-checks the user |

```
Sign in     browser -> POST /api/auth/sign-in -> Convex action checks the password
            Convex creates a session and returns the session token and an access token
            Next.js sets the cookie and returns only the access token

Every call  browser -> Convex with the access token
            Convex verifies signature, issuer, audience and expiry
            the guard loads the user and checks role and status

Refresh     ConvexProviderWithAuth asks for a new token
            -> POST /api/auth/token -> Convex checks the session -> new access token
```

## Convex configuration

```ts
// convex/auth.config.ts
export default {
  providers: [
    {
      type: "customJwt",
      applicationID: "aptivance",
      issuer: process.env.SITE_URL!,
      jwks: process.env.JWT_JWKS!, // data:text/plain;charset=utf-8;base64,...
      algorithm: "ES256",
    },
  ],
};
```

Convex requires `kid`, `alg` and `typ` in the token header, and `sub`, `iss` and `exp` in the payload. Always set `applicationID`. Without it Convex does not check `aud`, and a token made for another service could be accepted.

Token payload: `sub` is `<userId>|<sessionId>`, `iss` is `SITE_URL`, `aud` is `aptivance`, plus `iat` and `exp`. Do not put the role in the token. The guard reads it from the database, so a change takes effect at once.

Create the keys once for each environment with `scripts/generate-auth-keys.mjs`:

```js
import { exportJWK, exportPKCS8, generateKeyPair } from "jose";

const { publicKey, privateKey } = await generateKeyPair("ES256", { extractable: true });
const kid = crypto.randomUUID();
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid, alg: "ES256", use: "sig" }] };
console.log("JWT_KID=" + kid);
console.log("JWT_PRIVATE_KEY=" + JSON.stringify(await exportPKCS8(privateKey)));
console.log(
  "JWT_JWKS=data:text/plain;charset=utf-8;base64," +
    Buffer.from(JSON.stringify(jwks)).toString("base64"),
);
```

The private key is printed as a JSON string so its line breaks survive. Read it with `JSON.parse(process.env.JWT_PRIVATE_KEY!)` before `importPKCS8`. Set `JWT_KID` in Convex as well. To change keys, publish the old and new public keys together, switch signing to the new one, and remove the old one after 10 minutes.

## Files

```
convex/auth/
  node.ts         "use node" actions: signUp, signIn, resetPassword, acceptInvite, changePassword, refresh
  internal.ts     internal queries and mutations that read and write auth tables
  account.ts      public queries and mutations for a signed-in user
convex/lib/
  guards.ts       getViewer, requireUser, requireAdmin, requireOwner, requireEnrollment
  tokens.ts       newToken(), hashToken()
app/api/auth/[...action]/route.ts
components/auth/ConvexAuthProvider.tsx
```

## Passwords

- Hash with scrypt from `node:crypto` inside a `"use node"` action. Use `N = 2**17`, `r = 8`, `p = 1`, a 64-byte key, a 16-byte random salt, and `maxmem: 256 * 1024 * 1024`.
- Store `scrypt$131072$8$1$<salt>$<hash>` in base64url, so the cost can be raised later. On a successful sign-in with old parameters, hash again and save.
- Compare with `timingSafeEqual`.
- At least 10 characters, at most 128. No forced symbols. Refuse a password that contains the email or is on a bundled list of common passwords.
- When the email is unknown, still run scrypt against a fixed dummy hash so the response takes the same time.

## Tokens

```ts
// convex/lib/tokens.ts
const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/** Actions only. Mutations must stay deterministic. */
export function newToken(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return toHex(new Uint8Array(digest));
}
```

SHA-256 is right for these because they are long and random. It is not right for passwords.

| Kind | Lasts | Notes |
|---|---|---|
| Session | 30 days | Rotated once a day |
| `verify_email` | 24 hours | Single use |
| `reset_password` | 30 minutes | Single use. Asking again cancels the last one |
| `admin_invite` | 72 hours | Single use |

## Sessions

- Extend `expiresAt` when a session is refreshed and more than a day has passed.
- Rotate the session token at most once a day. Keep the last hash in `previousTokenHash` and accept it for 60 seconds, because two tabs can refresh together.
- If a previous token is used after those 60 seconds, treat it as theft: revoke the session and make the person sign in.
- Changing or resetting a password revokes every other session.
- Suspending a user revokes all their sessions. Guards also check `status`, so access stops on the next call.

## The cookie

```ts
{
  name: process.env.NODE_ENV === "production" ? "__Host-apt_session" : "apt_session",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
}
```

`__Host-` needs `secure`, `path: "/"` and no `domain`, which is why it is used only in production.

## Route handlers

All are `POST` and send `Cache-Control: no-store`.

| Path | Does |
|---|---|
| `/api/auth/sign-up` | Creates a student, sends the verification email, starts a session |
| `/api/auth/sign-in` | Checks the password, starts a session |
| `/api/auth/token` | Returns a new access token from the cookie |
| `/api/auth/sign-out` | Revokes the session, clears the cookie |
| `/api/auth/forgot` | Always answers the same way, whether or not the email exists |
| `/api/auth/reset` | Sets the password, revokes sessions, starts a new one |
| `/api/auth/accept-invite` | Sets a new admin's password |

Each handler must:

1. Refuse the request with 403 if the `Origin` header is not `NEXT_PUBLIC_SITE_URL`. With `sameSite: "lax"` this stops cross-site requests.
2. Check the body with zod.
3. Call the Convex action with `serverSecret: process.env.AUTH_SERVER_SECRET` and the visitor's IP address. The action refuses a wrong secret. This is what makes the IP address trustworthy for rate limits.
4. Never log a password, a token or the request body.

## Client provider

```tsx
"use client";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

async function requestToken(): Promise<string | null> {
  const res = await fetch("/api/auth/token", { method: "POST" });
  if (!res.ok) return null;
  return ((await res.json()) as { accessToken: string }).accessToken;
}

function useAptivanceAuth() {
  const [state, setState] = useState({ isLoading: true, isAuthenticated: false });

  useEffect(() => {
    let live = true;
    void requestToken().then((token) => {
      if (live) setState({ isLoading: false, isAuthenticated: token !== null });
    });
    return () => {
      live = false;
    };
  }, []);

  const fetchAccessToken = useCallback(async () => {
    const token = await requestToken();
    if (token === null) setState({ isLoading: false, isAuthenticated: false });
    return token;
  }, []);

  return useMemo(() => ({ ...state, fetchAccessToken }), [state, fetchAccessToken]);
}

export function ConvexAuthProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useAptivanceAuth}>
      {children}
    </ConvexProviderWithAuth>
  );
}
```

After sign-in or sign-out, do a full page navigation (`window.location.assign`). It clears every cached query from the last user. Mount this provider in `/learn`, `/admin` and `/checkout` layouts only, so public pages do not carry it.

## Guards

```ts
// convex/lib/guards.ts
import { ConvexError } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;

export async function getViewer(ctx: Ctx): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const userId = ctx.db.normalizeId("users", identity.subject.split("|")[0]);
  const user = userId ? await ctx.db.get(userId) : null;
  return user && user.status === "active" ? user : null;
}

export async function requireUser(ctx: Ctx) {
  const user = await getViewer(ctx);
  if (!user) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Sign in to continue." });
  return user;
}

export async function requireAdmin(ctx: Ctx) {
  const user = await requireUser(ctx);
  if (user.role !== "admin") {
    throw new ConvexError({ code: "FORBIDDEN", message: "This page is for Aptivance staff." });
  }
  return user;
}

export async function requireOwner(ctx: Ctx) {
  const user = await requireAdmin(ctx);
  if (!user.isOwner) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Only the owner can do this." });
  }
  return user;
}

/** The student's live access to a course. Checks the date as well as the status. */
export async function requireEnrollment(ctx: Ctx, courseId: Id<"courses">, now: number) {
  const user = await requireUser(ctx);
  const enrollment = await ctx.db
    .query("enrollments")
    .withIndex("by_user_course", (q) => q.eq("userId", user._id).eq("courseId", courseId))
    .order("desc")
    .first();
  const open =
    enrollment !== null &&
    (enrollment.status === "active" || enrollment.status === "completed") &&
    (enrollment.expiresAt === undefined || enrollment.expiresAt > now);
  if (!open) throw new ConvexError({ code: "NO_ACCESS", message: "Enrol to open this course." });
  return { user, enrollment };
}
```

Actions have no `ctx.db`. They call `internal.auth.internal.viewer` through `ctx.runQuery` and check the result.

## Rate limits

With `@convex-dev/rate-limiter`:

| Action | Limit |
|---|---|
| Sign in, for each email | 5 in 15 minutes |
| Sign in, for each IP | 30 in 15 minutes |
| Sign up, for each IP | 10 an hour |
| Forgot password, for each email | 3 an hour |
| Resend verification, for each user | 3 an hour |

Say "Too many tries. Wait 15 minutes, then try again." Do not lock the account, because that lets a stranger lock someone out.

## Rules for people

- **Unverified students** can buy and start learning. A banner asks them to confirm their email. They must confirm before a certificate is issued, because it carries their identity.
- **Resetting a password** also marks the email as verified, since the link proves they own it.
- **Signing up** starts a session at once and returns the person to where they were, such as checkout (T10).
- **Signing up with an email already in use** starts no session and changes nothing. The screen says "Check your email", and the email says an account exists and links to sign in. This does reveal that the email is known, which T10 accepts. The limit on sign-ups for each IP slows anyone testing a list.
- **The first owner** is made with `pnpm exec convex run admin/bootstrap:createOwner '{"email":"...","name":"..."}'`. It is an internal function, works only while no owner exists, and sends an invitation. No password is ever typed into a script.
- **New admins** come only from an owner's invitation in `/admin/team`. The sign-up path always writes `role: "student"` and ignores any role it is sent.
- **The last owner** cannot be removed or demoted.
- **Name changes** after a certificate is issued do not alter that certificate.

## Tests that must exist

1. A student calling an admin function gets `FORBIDDEN`. Loop over every public function in `convex/admin` and in every `admin.ts` file, such as `catalogue/admin.ts`.
2. A suspended user is refused while their access token is still valid.
3. A reset link works once, then fails. An expired one fails.
4. Reset revokes the other sessions.
5. Two refreshes at once both succeed. The old token used 61 seconds later revokes the session.
6. Sign-up with `role: "admin"` in the body creates a student.
7. A request from another origin gets 403.
8. A token signed with another key, or with the wrong `aud`, is refused.
