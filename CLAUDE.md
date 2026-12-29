# Aptivance LMS

Single-creator learning platform. Aptivance publishes and sells courses. Students pay through Paystack, learn in a private dashboard, pass each module to open the next, and earn a certificate anyone can verify.

Builder: Franklin Enunwa. Client: Florence, Aptivance.

## Stack

Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript strict, Tailwind CSS 4, Convex (database, functions, HTTP, crons), custom auth (no auth library), Paystack, Resend through `@convex-dev/resend`, React Email 6, GSAP with ScrollTrigger, Cloudflare R2 for files, Cloudflare Stream for video.

## Read before you write

Always read `docs/02-decisions.md` first. It says what is agreed and what is only a default. Then read the doc for the area you are touching:

| Touching | Read |
|---|---|
| Any feature | `docs/01-product-spec.md` |
| Folder layout, routes, env vars | `docs/03-architecture.md` |
| Tables and indexes | `docs/04-data-model.md` |
| Sign-in, sessions, roles | `docs/05-auth.md` |
| Any Convex function | `docs/06-backend-functions.md` |
| Modules, quizzes, grading, certificates | `docs/07-learning-rules.md` |
| Checkout, webhook, refunds | `docs/08-payments.md` |
| Email | `docs/09-emails.md` |
| Any UI | `docs/10-design-system.md` and `docs/11-screens.md` |
| Animation | `docs/12-motion.md` |
| Video and files | `docs/13-media.md` |
| Traffic, SEO, performance | `docs/14-analytics-seo.md` |
| Course copy and seed data | `docs/18-courses.md` |
| Tests, security | `docs/15-quality.md` |
| What to do next | `docs/16-build-plan.md` |

`design/README.md` maps every route to its screenshots and source. Look at the screenshots before building a screen, and compare your result with them after. `design/art/` holds the portraits as SVG. `design/*.dc.html` holds the source of every approved screen. Take exact sizes, colours and copy from there.

## Commands

```bash
pnpm dev            # Next.js and Convex together
pnpm typecheck      # tsc --noEmit for app and convex/
pnpm lint
pnpm test           # vitest with convex-test
pnpm test:e2e       # playwright
pnpm email          # React Email preview
```

Create these scripts in Phase 0. Run `pnpm typecheck && pnpm lint && pnpm test` before you call any task done.

## Rules that must never break

1. **Access is decided on the server.** Every Convex function calls a guard from `convex/lib/guards.ts` as its first line. Hidden buttons are not security.
2. **Never trust the browser about money.** Price comes from the database. Access is granted only after Paystack's own API confirms status, amount, currency and reference.
3. **Quiz answers never reach the browser before submission.** Queries strip `correctOptionIds` and `explanation`.
4. **Video and file links are signed and short-lived.** Never return a permanent media URL or a storage key.
5. **Fulfilment, certificates and emails are idempotent.** Each has a unique key. Running it twice changes nothing.
6. **Money is an integer in minor units** (kobo, cents), stored with its currency.
7. **Store only hashes** of session tokens, reset tokens and verification tokens.
8. **No secret in the client bundle.** Only variables starting `NEXT_PUBLIC_` may appear in client code.
9. **Public Convex functions validate `args` and `returns`.** Anything the client should not call is `internal*`.
10. **Animation never hides content.** With JavaScript off, or reduced motion on, every page is complete.

## Convex conventions

- Use `withIndex`, not `.filter()`, on any table that grows. Paginate every list that can pass 100 rows.
- Queries and mutations are deterministic: no `fetch`. Do network work in actions, then write through one internal mutation.
- Prefer one mutation that does all the writes over several called in a row from an action.
- `"use node"` files contain only actions.
- Errors the user should read: `throw new ConvexError({ code, message })`. Codes are listed in `docs/06-backend-functions.md`.

## UI conventions

- Server Components by default. Add `"use client"` at the smallest leaf that needs it.
- Use the tokens in `docs/10-design-system.md`. No raw hex values in components.
- **The public site sells what a person gains from a course. The dashboards are where the learning system lives.** Never explain modules, locks, pass marks or grading in landing page headlines.
- The pass line belongs to the dashboards. Use it only where a score meets a pass mark. The public site is led by the portraits.
- Sentence case. Buttons say what happens: "Release grade", not "Submit". No emoji in the interface.
- Every list has an empty state, a loading state and an error state.

## Working style

- Work one phase at a time from `docs/16-build-plan.md`. Do not start the next phase until its exit checks pass.
- If a requirement is marked `DEFAULT` in `docs/02-decisions.md`, build the default behind a setting or a single function so it is cheap to change.
- If a doc and the code disagree, stop and say so. Update the doc in the same commit as the code.
- Package APIs move. Before using an API from memory for Next.js, Convex, GSAP, React Email or Paystack, check the installed version's types or official docs.
- Never invent testimonials, statistics, accreditations or facts about Aptivance. Leave a labelled placeholder.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
