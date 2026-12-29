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
            Convex creates a session and returns the session token
            Next.js sets the cookie and returns only the role. The page then loads afresh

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

- `node scripts/generate-auth-keys.mjs --dev` makes them and sets them on your own dev deployment and in `.env.local`. It never prints them, and refuses anything but a dev deployment.
- `node scripts/generate-auth-keys.mjs https://<domain>` prints them, for production.

`JWT_PRIVATE_KEY` is the PKCS8 key on one line, without its header and footer, so no env file can damage its line breaks. `convex/auth/jwt.ts` puts them back. To change keys, publish the old and new public keys together, switch signing to the new one, and remove the old one after 10 minutes.

## Files

```
convex/auth/
  node.ts         "use node" actions: signUp, signIn, refresh, signOut, requestReset, resetPassword, acceptInvite, changePassword
  passwords.ts    scrypt hashing and checking
  jwt.ts          signs the access token
  internal.ts     internal queries and mutations that read and write auth tables
  account.ts      public queries and mutations for a signed-in user
convex/lib/
  guards.ts       getViewer, requireUser, requireAdmin, requireOwner, requireEnrollment
  tokens.ts       newToken(), hashToken()
  accounts.ts     rules for names, emails, phones and passwords, shared with the forms
  rateLimits.ts   the limits below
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

Tokens for links are made in `convex/emails/send.tsx`, at the moment the email is written. They are never passed as function arguments, because Convex keeps scheduled arguments in its database.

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
| `/api/auth/token` | Returns a new access token from the cookie, or null when signed out |
| `/api/auth/sign-out` | Revokes the session, clears the cookie |
| `/api/auth/forgot` | Always answers the same way, whether or not the email exists |
| `/api/auth/reset` | Sets the password, revokes sessions, starts a new one |
| `/api/auth/accept-invite` | Sets a new admin's password |
| `/api/auth/verify-email` | Confirms an email from its link, after the person presses a button. Some email apps open links by themselves |

Each handler must:

1. Refuse the request with 403 if the `Origin` header is not `NEXT_PUBLIC_SITE_URL`. A Vercel preview also accepts its own address. With `sameSite: "lax"` this stops cross-site requests.
2. Check the body with zod.
3. Call the Convex action with `serverSecret: process.env.AUTH_SERVER_SECRET` and the visitor's IP address. The action refuses a wrong secret. This is what makes the IP address trustworthy for rate limits.
4. Never log a password, a token or the request body.

## Client provider

The code is in `components/auth/ConvexAuthProvider.tsx`. It keeps the access token in memory only. A lost connection is not treated as signed out: it tries again until it gets an answer.

After sign-in or sign-out, do a full page navigation (`window.location.assign`). It clears every cached query from the last user. Mount this provider in `/learn`, `/admin` and `/checkout` layouts only, so public pages do not carry it.

## Guards

The code is in `convex/lib/guards.ts`: `getViewer`, `requireUser`, `requireAdmin`, `requireOwner` and `requireEnrollment`. Each loads the person from the database, so a suspension or a new role takes effect on the next call.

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
| Change password, for each user | 5 in 15 minutes |

A correct password clears the count for that email.

Say "Too many tries. Wait 15 minutes, then try again." Do not lock the account, because that lets a stranger lock someone out.

## Rules for people

- **Unverified students** can buy and start learning. A banner asks them to confirm their email. They must confirm before a certificate is issued, because it carries their identity.
- **Resetting a password** also marks the email as verified, since the link proves they own it.
- **Signing up** starts a session at once and returns the person to where they were, such as checkout (T10).
- **Signing up with an email already in use** starts no session and changes nothing. The screen says "Check your email", and the email says an account exists and links to sign in. This does reveal that the email is known, which T10 accepts. The limit on sign-ups for each IP slows anyone testing a list.
- **The first owner** is made with `pnpm exec convex run admin/bootstrap:createOwner '{"email":"...","name":"..."}'`. It is an internal function, works only while no owner exists, and sends an invitation. No password is ever typed into a script.
- **New admins** come only from an owner's invitation in `/admin/team`. The sign-up path always writes `role: "student"` and ignores any role it is sent.
- **An email with a student account** cannot be invited as an admin. Anyone could have made that account, so it is never given more rights.
- **An invited admin** has no password until they accept, so "Forgot your password?" sends them nothing. Inviting them again cancels the last link.
- **Removing an admin** ends their sessions and deletes their password. The record stays, because past work points to it.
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
