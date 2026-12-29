# Build plan

Four weeks from the first payment **and** Aptivance's content, whichever comes later. Run each phase with `/phase N`.

| Phase | Week | Result |
|---|---|---|
| 0. Foundation | 1 | Project runs, tokens and base components ready |
| 1. Accounts | 1 | Sign-in, roles, guards |
| 2. Catalogue and builder | 1 to 2 | Admin can build and publish a course |
| 3. Learning | 2 | Lessons, quizzes, assignments, grading, unlocking |
| 4. Payments | 3 | Plans, checkout, access |
| 5. Live sessions | 3 | Times, booking, reminders |
| 6. Certificates and public site | 3 to 4 | Certificates, every public page, motion |
| 7. Numbers, content, launch | 4 | Analytics, website editor, checks, handover |

**Show Florence something at the end of every week**: a link and three lines on what to try. Her first round of revisions fits best after Phase 3, when changing direction is still cheap.

---

## Phase 0. Foundation

**Read**: `02`, `03`, `04`, `10`.
**Franklin first**: create accounts under Aptivance's email (D19). Send Florence the message in `02`.

1. Scaffold Next.js 16, TypeScript strict, Tailwind 4, Convex, ESLint, Prettier, vitest, Playwright.
2. Add `convex/schema.ts` from `04-data-model.md`. Add the components in `09-emails.md`.
3. Add the theme and font from `10-design-system.md`. Check that `₦` shows in Familjen Grotesk.
4. Build `components/ui/*` and `components/brand/*`, and the `/dev/ui` page.
5. Add `lib/format.ts` for money and dates, and `convex/lib/errors.ts`.
6. Set up CI, `.env.example`, security headers and the seed script. Write a short `README.md` for running the project.

**Exit checks**
- [ ] `pnpm dev` starts both parts from a clean clone, following the README only
- [ ] `/dev/ui` shows every component and its states at both widths, with no axe problems
- [ ] CI passes on a pull request
- [ ] `formatMoney(4500000, "NGN")` gives `₦45,000`

## Phase 1. Accounts

**Read**: `05`, `06` (auth), `09` (account emails), `15` (security).

1. Keys, `auth.config.ts`, tokens, guards.
2. Auth tables' internal functions and the Node actions.
3. Route handlers with origin check and rate limits.
4. Client provider, `proxy.ts`, sign-in, sign-up, confirm, forgot, reset and accept-invite pages.
5. Student and admin shells with sidebars.
6. `/admin/team`, `/learn/account`, and `createOwner`.
7. Account emails.

**Exit checks**
- [ ] All eight tests at the end of `05-auth.md` pass
- [ ] Signing out in one tab ends the session in another within 10 minutes, and at once on refresh
- [ ] Session tokens never appear in page source, in `localStorage` or in logs

## Phase 2. Catalogue and course builder

**Read**: `06` (catalogue), `11` (admin courses, builder), `13`.

1. Fields: create, rename, reorder, remove with a move.
2. Courses, modules, lessons: create, edit, reorder, draft and publish.
3. Media layer: video upload and webhook, file upload with checks.
4. The download switch for each file.
5. Prices tab with per-course overrides.
6. Publish checks with links to each problem.

**Exit checks**
- [ ] Someone who is not a developer builds a two-module course with every kind of lesson from `/admin`, unaided
- [ ] A 500 MB video survives a dropped connection during upload
- [ ] Reordering works with a keyboard
- [ ] No answer from any public query contains a storage key or provider ID

## Phase 3. Learning

**Read**: `07`, `06` (learning, assessments), `11` (student area, grading), `13` (playback).

1. `lib/progression.ts` and its tests. Do this first.
2. Student home, course outline, lesson page with player and files.
3. Quiz editor, quiz page, marking.
4. Assignment page, grading queue, release.
5. Notifications and the grade email.
6. "Try it as a student" for admins.

Until Phase 4 exists, use `admin/students.grantAccess` to enrol test students.

**Exit checks**
- [ ] All tests in `07-learning-rules.md` pass, except the certificate ones
- [ ] Journeys 2 and 3 in `15-quality.md` pass
- [ ] Typing a locked lesson's address shows what opens it, and nothing else
- [ ] Turning off the network in the middle of a quiz loses no answers

**Then**: revision round 1 with Florence.

## Phase 4. Payments

**Read**: `08`, `06` (payments), `09` (payment emails), `11` (pricing, checkout, payments).
**Needs from Florence**: D2 to D7 and D17 answered. Paystack account verified. International payments requested.

1. The public header, footer, course list and course page, moved here from Phase 6 because Journey 1 starts there. Still pages only, no motion. Then plans and prices in the admin area, and the public pricing page.
2. `checkout.start` and the checkout page.
3. `signature.ts`, the webhook, `fulfil`.
4. The return page, `confirm`, and the reconcile job.
5. Upgrades, refunds, duplicates, manual access.
6. History and receipts.

**Exit checks**
- [ ] All tests in `08-payments.md` pass
- [ ] Journey 1 passes with Paystack test keys
- [ ] With the webhook turned off, a paid student still gets access through the reconcile job
- [ ] The webhook log shows which signature header Paystack is sending

## Phase 5. Live sessions

**Read**: `06` (live), `11` (both live screens), `09` (session emails).

1. Open times, once or weekly, with overlap checks.
2. Student booking, cancelling and credits.
3. Meeting link, move, cancel, done.
4. Reminders and `.ics` files.

**Exit checks**
- [ ] Journey 6 passes
- [ ] Two students booking one time at once: one gets it, the other is told and sees fresh times
- [ ] A student in London sees London time with Lagos time beside it, on both sides of the clock change
- [ ] Each reminder is sent once

## Phase 6. Certificates and public site

**Read**: `07` (certificates), `11` (public site), `12`, `14` (search, speed).
**Needs from Florence**: D16 and D18, plus words for About, Contact and FAQ, and for every course: the promise, outcomes, what students finish with, and who it is for.

1. Issue, PDF, download, `/verify`.
2. The rest of the public pages, server-rendered, matching the design: home, About, Contact, `/verify`.
3. Page titles, sitemap, structured data, share images.
4. Motion scenes, in the order in `12-motion.md`, after the still pages are finished and approved.

**Exit checks**
- [ ] Journey 4 passes
- [ ] The QR code on a printed certificate opens the right page
- [ ] Every public page meets the speed budget
- [ ] No headline on a public page explains how the platform works. Read them all aloud as a visitor
- [ ] The motion checklist is complete
- [ ] Every page reads properly with JavaScript turned off

## Phase 7. Numbers, content, launch

**Read**: `14`, `11` (admin overview, website), `15`, `17`.

1. Visit counting, daily totals, the overview.
2. Website editor: banner, text, testimonials, questions, order.
3. Students list and student page.
4. `/audit all`, then fix everything serious.
5. Full test run, then revision round 2.
6. Privacy, terms and refund pages.
7. Launch and handover from `17-launch-handover.md`.

**Exit checks**
- [ ] Revenue on the overview equals the paid total in Paystack for the same days
- [ ] Journeys 1 to 7 pass on production, using one real low-price purchase that is then refunded
- [ ] Florence has approved the copy for all six courses, line by line
- [ ] No `[brackets]` and no sample content anywhere on the live site
- [ ] Everything in `17-launch-handover.md` is ticked

---

## If time runs short

The four weeks are tight for this scope. If something has to move, move it in this order, and agree it with Florence in writing first:

1. Scroll scenes 4 and 5. The hero is enough to launch with.
2. Weekly patterns for open times. Add them one at a time at first.
3. Upgrades by the student. The admin can do it by hand.
4. US dollar prices. These depend on Paystack anyway.

Never cut: guards, the payment checks, server-side quiz marking, or backups.
