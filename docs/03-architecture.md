# Architecture

## System shape

```
Browser
  |-- Next.js 16 on Vercel
  |     |-- public pages: server-rendered, cached
  |     |-- /learn/* and /admin/*: thin shells, live data over the Convex client
  |     `-- /api/auth/*: the only place cookies are set or cleared
  |
  `-- Convex (WebSocket, with a short-lived access token)
        |-- queries and mutations: all business rules
        |-- actions: Paystack API, password hashing, PDF, media
        |-- http.ts: Paystack, Resend and Stream webhooks
        |-- crons.ts: reminders, clean-up, daily rollups
        `-- components: resend, rateLimiter, r2
```

Next.js never holds business rules. If a rule exists only in a React component or a route handler, it is in the wrong place.

## Packages

Install the latest stable release of each at Phase 0 and commit the lockfile. These were the current versions on 26 December 2026:

| Package | Version | For |
|---|---|---|
| next | 16.5.3 | App |
| convex | 1.52.0 | Backend |
| convex-test | 0.0.76 | Backend tests |
| @convex-dev/resend | 0.2.10 | Email queue |
| @convex-dev/rate-limiter | 0.5.0 | Rate limits |
| @convex-dev/r2 | 0.11.1 | File storage |
| react-email | 6.11.23 | Templates and rendering, all from this one package |
| tailwindcss | 4.3.5 | Styling |
| gsap | 3.15.1 | Animation |
| @gsap/react | 2.1.2 | `useGSAP` |
| lenis | 1.3.32 | Optional. See `12-motion.md` |

TypeScript stays on 6.0, because `eslint-config-next` 16.5 does not support 7 yet. ESLint stays on 9.

Also: `jose` (tokens), `zod` (forms), `@react-pdf/renderer` (certificates), `@dnd-kit/core` and `@dnd-kit/sortable` (reordering), `vitest`, `@playwright/test`, `@axe-core/playwright`.

## Folders

```
app/
  (site)/                 public pages, shared header and footer
    page.tsx              home
    courses/page.tsx      catalogue
    courses/[slug]/page.tsx
    pricing/  about/  contact/
    verify/page.tsx       verify/[code]/page.tsx
  (auth)/
    sign-in/  sign-up/  verify-email/  forgot-password/  reset-password/
    accept-invite/        new admin sets a password
  checkout/[courseSlug]/page.tsx      checkout/return/page.tsx
  learn/                  student area, signed in
    page.tsx
    [courseSlug]/page.tsx             course outline
    [courseSlug]/[lessonId]/page.tsx
    [courseSlug]/assessment/[assessmentId]/page.tsx
    live/  results/  payments/  account/
  admin/                  admin role only
    page.tsx              overview
    courses/  courses/[id]/  grading/  students/  students/[id]/
    plans/  live/  website/  team/  account/
  api/auth/[...action]/route.ts
  sitemap.ts  robots.ts  opengraph-image.tsx
components/
  app/                    the sidebar shell and account page both areas share
  auth/                   sign-in forms and the Convex provider
  ui/                     Button, Field, Select, Switch, Table, Chip, Dialog, Toast
  brand/                  Logo, Portrait, PortraitPicker, Frieze, WorkSample, PassLine, ScoreColumn, ModuleColumns
  motion/                 client-only GSAP pieces
  site/  learn/  admin/
convex/
  schema.ts  http.ts  crons.ts  convex.config.ts  auth.config.ts
  lib/                    guards, progression, pricing, limits, media, tokens, errors
  auth/  catalogue/  learning/  assessments/  payments/  live/  certificates/
  content/  analytics/  emails/  admin/
emails/                   React Email templates
lib/                      client helpers: formatMoney, formatDate, convexServer
proxy.ts                  redirects for signed-out visitors only
design/                   approved screens and artwork, reference only
```

## proxy.ts

Next.js 16 renamed `middleware.ts` to `proxy.ts`, and the exported function to `proxy`. Use it for one thing: if a visitor opens `/learn` or `/admin` with no session cookie, redirect to `/sign-in?next=<path>`. It is a convenience. Real access checks are in Convex.

Validate `next` before using it. Accept only a path that starts with a single `/`, with no `//` or backslash.

## Rendering

| Route | How | Fresh when |
|---|---|---|
| Home, About, Pricing, Contact | Server-rendered, cached | An admin publishes website content or plans |
| Catalogue, course page | Server-rendered, cached | An admin publishes or edits a course |
| `verify/[code]` | Server-rendered, never cached | Every request |
| `/learn/*`, `/admin/*` | Convex live queries, `noindex` | Live |

To refresh cached pages, Convex calls `POST /api/revalidate` with `REVALIDATE_SECRET` and a cache tag (`site`, `courses`, `course:<slug>`, `plans`) after a publish.

## Environment variables

**Convex** (`pnpm exec convex env set`). Use separate values for development and production.

| Name | Purpose |
|---|---|
| `SITE_URL` | `https://<domain>`, used in links and as the token issuer |
| `JWT_PRIVATE_KEY` | ES256 private key, PKCS8, on one line without its header. See `05-auth.md` |
| `JWT_KID` | ID of the current signing key |
| `JWT_JWKS` | Public key set as a `data:` URI |
| `AUTH_SERVER_SECRET` | Proves a call came from our Next.js server |
| `PAYSTACK_SECRET_KEY` | Paystack API |
| `PAYSTACK_WEBHOOK_SECRET` | Starts `whsec_` |
| `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` | Email |
| `EMAIL_FROM`, `EMAIL_REPLY_TO` | Sender and reply address |
| `EMAIL_TEST_MODE` | `true` everywhere except production |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_TOKEN` | Files |
| `STREAM_ACCOUNT_ID`, `STREAM_API_TOKEN`, `STREAM_SIGNING_KEY_ID`, `STREAM_SIGNING_KEY`, `STREAM_WEBHOOK_SECRET` | Video |
| `REVALIDATE_SECRET` | Shared with Vercel |

**Vercel**

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Convex client |
| `NEXT_PUBLIC_SITE_URL` | Canonical links |
| `AUTH_SERVER_SECRET`, `REVALIDATE_SECRET` | Same values as in Convex |

Paystack's public key is not needed, because checkout uses Paystack's hosted page. Keep an `.env.example` with names and no values.

## Environments

- **Development**: each developer's own Convex deployment, Paystack test keys, `EMAIL_TEST_MODE=true`.
- **Preview**: a Vercel preview with a Convex preview deployment and seed data. Never production data.
- **Production**: `main` branch only.
