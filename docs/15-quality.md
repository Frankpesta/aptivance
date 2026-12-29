# Quality: tests, security, accessibility

## Tests

| Level | Tool | Covers |
|---|---|---|
| Rules | vitest | `lib/progression`, `lib/pricing`, quiz marking, signature check, money and date formatting |
| Backend | convex-test | Every mutation that changes access, money or grades. Every guard |
| Whole journeys | Playwright | The seven journeys below, at 1440 and 390 px |
| Accessibility | axe with Playwright | Every screen, no serious problems |

### Journeys

1. Visitor finds a course, signs up, pays in Paystack test mode, and opens the first lesson.
2. Student does not pass a quiz, tries again, passes, and the next module opens.
3. Student sends an assignment, the admin grades it with feedback, the student gets the email, and the module opens.
4. Student passes the last module, downloads the certificate, and a signed-out visitor checks its ID.
5. Admin creates a field, a course, a module, each kind of lesson, a quiz and an assignment, and publishes, with no developer.
6. Student on the higher plan books a session. A student on the lower plan cannot, even by calling the function directly.
7. Admin changes the home banner, and the public page shows it.

These match the PRD's acceptance criteria, so passing them is the proof of completion to show Florence.

Each doc also has its own list of tests that must exist. Those are part of the phase that builds the area.

### Seed data

`pnpm exec convex run dev/seed:run` fills a development deployment with the six courses in `18-courses.md`, and the people and scores used in the design. It must refuse to run when `EMAIL_TEST_MODE` is `false`, which marks production.

## Security

### What we are protecting

| Risk | Defence |
|---|---|
| Content used without paying | Guards on every read, signed short links, no storage keys in answers |
| Free access through a forged payment | Signature check, then Paystack's own API, then amount, currency and reference compared |
| Quiz answers read from the browser | Stripped on the server, with a test |
| A student reaching admin functions | `requireAdmin` first in each, with a test that loops over all of them |
| One student reading another's work | Every query starts from the signed-in user or checks ownership. An ID from the browser is never proof |
| Password guessing | Rate limits, scrypt, one generic error |
| Stolen session | `httpOnly` cookie, rotation, reuse detection, sign out everywhere |
| Script in user text | React escapes it. Markdown is cleaned with a strict allow-list. No `dangerouslySetInnerHTML` except for cleaned Markdown |
| Harmful upload | Type check on content, random names, downloads instead of display |
| Guessing certificate IDs | 850 billion combinations, rate limit, only name, course and date shown |

### Headers

Set in `next.config.ts`: a Content Security Policy with no `unsafe-eval` in production, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`, and a `Permissions-Policy` that turns off camera, microphone and location.

The policy must allow the Convex deployment (`https` and `wss`), the Stream player and its video hosts, and the R2 host. Paystack is a full page redirect, so it needs no entry.

Scripts are allowed with `unsafe-inline`. Next.js puts small inline scripts in every page, and approving them one by one with a nonce would stop public pages from being cached. The defence against injected scripts is escaping, cleaned Markdown and no outside script hosts.

### Secrets

- Never in the repository. `.env*.local` is ignored. Add a secret scan to CI.
- Different values for each environment.
- Changing one is written up in `docs/runbook.md`, created in Phase 7.

### Privacy

The platform holds names, emails, phone numbers, coursework and payment records of people in Nigeria and abroad. Nigeria's data protection law applies, and other countries' laws may.

- Collect only what the screens use. Phone and country are optional.
- The privacy policy says what is held, why, for how long, and who processes it: Convex, Vercel, Paystack, Resend, Cloudflare.
- An admin can export and remove a student's data on request.
- Logs carry user IDs, never emails, tokens or coursework.

Florence should have the policy, terms and refund policy reviewed by someone qualified. This pack does not provide legal advice.

## Accessibility

Target WCAG 2.2 AA.

- Everything works by keyboard, in a sensible order, with a visible focus ring: 3 px `#C98200`, 3 px offset. On kola, use marigold.
- A "Skip to content" link.
- Real buttons, links, labels and tables.
- `ModuleColumns` reads as a list: "Costs, passed with 94", "Teams, in progress, 2 of 4 lessons done". The drawing itself is hidden from screen readers.
- Colour never carries meaning alone.
- Reordering works without dragging.
- Results, errors and saves are announced.
- Touch targets are at least 44 px.
- Video has captions when supplied. The admin sees a reminder when a video has none.
- Zoom to 200% and text spacing changes break nothing.
- Quizzes have no time limit.

## CI

On each pull request: install, typecheck, lint, unit and backend tests, build, Playwright against a preview, axe, Lighthouse on public pages, and a dependency audit. `main` deploys only when all pass. Deploy Convex before Next.js. Change the schema in two steps, adding first and removing later, so the old site keeps working during a deploy.
