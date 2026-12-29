# Decisions and defaults

The PRD leaves some questions open. So that building is not blocked, each one has a default here. A default is a working assumption, not an agreement.

**Status**

- `AGREED`: put to Florence in writing by Franklin on 23 or 24 December 2026. She has not yet replied to the 24 December answers, so treat scope as offered, not signed off.
- `DEFAULT`: chosen in this pack so building can start. Needs the named person to confirm.
- `DECIDED`: a technical choice that belongs to Franklin. He can overrule it.

## Defaults that need Florence

| # | Question | Default built | What changes if she says otherwise | Confirm before |
|---|---|---|---|---|
| D1 | Is the 24 December scope accepted? | Built as written | Scope | Phase 0 |
| D2 | One-time payment or subscription? | One-time | Subscriptions need Paystack plans, renewal and expiry handling. This is new work, not a setting | Phase 4 |
| D3 | What does a plan cover? | One course per payment. The schema also supports a bundle or the whole catalogue | Set `plans.scope` | Phase 4 |
| D4 | Does access expire? | No | Set `plans.accessDays` | Phase 4 |
| D5 | How many live sessions does the higher plan include? | 4 for each enrolment | Set `plans.liveSessionCredits`. **The PRD does not ask this. Unlimited one-on-one time at a fixed price is a real cost to Florence, so raise it early** | Phase 5 |
| D6 | Upgrades | Student pays the difference between the two plans | `lib/pricing.ts` | Phase 4 |
| D7 | Refunds | Admin refunds in Paystack. The platform records it and ends access | `payments.applyRefund` | Phase 4 |
| D8 | More than one admin login? | Yes, several admins with the same rights, added by the owner | Limit invitations | Phase 1 |
| D9 | One field (category) for each course or several? | One | A join table | Phase 2 |
| D23 | What does each course teach, and how are courses grouped? | The outlines and three fields in `18-courses.md` | Course pages and seed data | Phase 2 |
| D10 | Live session tool | Admin pastes a Google Meet or Zoom link | An API integration is new work | Phase 5 |
| D11 | How is a session booked? | Admin opens times, student picks one | Booking screens | Phase 5 |
| D12 | A module with no quiz or assignment | Opens the next module when all its lessons are done | `lib/progression.ts` | Phase 3 |
| D13 | Retry limits | Unlimited, no waiting period | `assessments.cooldownMinutes` exists and defaults to 0 | Phase 3 |
| D14 | Quiz question types | One right answer, several right answers, true or false | Short answers need manual marking | Phase 3 |
| D15 | Assignment files | PDF, DOCX, XLSX, PPTX, PNG, JPG. 25 MB each, 5 files | `lib/limits.ts` | Phase 3 |
| D16 | Certificate wording and signature | The layout in the design, no signature | `CertificatePdf.tsx` | Phase 6 |
| D17 | US dollar prices at launch | Hidden until `settings.usdEnabled` is on | One switch, after Paystack approves | Phase 4 |
| D18 | Brand colours and logo | The palette and mark in the design | Tokens in one file | Phase 0 |

## Defaults that need Franklin

| # | Question | Default | Confirm before |
|---|---|---|---|
| D19 | Whose name are hosting accounts in? | Create every account under an Aptivance email from day one, with Franklin invited as a member and paying for the start. This avoids a migration and matches the ownership promise | Phase 0 |
| D20 | When do recurring costs start? | Review usage monthly. Warn Florence at 60% of any free or included limit | Launch |
| D21 | What does one year of support cover? | Bug fixes, security updates and help using the platform. First reply within two working days. New features are quoted separately | Launch |
| D22 | Revision or new feature? | A revision changes how an agreed feature looks or reads. A new feature adds a screen, a table, an integration or a rule that is not in `01-product-spec.md` | Phase 7 |

D21 and D22 are Franklin's proposals to make. Florence should agree to them in writing before the first payment.

## Technical decisions

**T1. Convex for the whole backend.** `DECIDED`. Database, functions, webhooks, scheduled jobs and live updates in one place. No separate API server.

**T2. Custom auth that issues its own tokens.** `DECIDED`. Sessions live in Convex. A short-lived ES256 token proves identity to Convex through its `customJwt` provider. See `05-auth.md`.

**T3. Convex fulfils payments, not Next.js.** `DECIDED`. Paystack calls a Convex HTTP endpoint, so a front-end deploy or outage cannot lose a payment.

**T4. Cloudflare Stream for video, R2 for files.** `DECIDED`. Many students will be on mobile data with changing speed, so video must adapt its quality. Plain file storage cannot do that. Everything goes through `convex/lib/media.ts`, so the provider can be swapped. Compare current prices before Phase 2.

**T5. Website traffic is counted by the platform itself.** `DECIDED`. The PRD needs traffic inside the admin dashboard, and hosted analytics tools vary in whether they let you read numbers back out. A small counter in Convex gives Aptivance data it owns, with no cookies. See `14-analytics-seo.md`.

**T6. Quiz content is copied into each attempt.** `DECIDED`. Editing a quiz later never changes a past score.

**T7. A certificate is a snapshot.** `DECIDED`. Name, course title and date are copied when it is issued. Adding a module later does not cancel a certificate already earned.

**T9. The public site leads with benefits.** `DECIDED` by Franklin, 26 December 2026. Landing pages talk about what a person gains and learns. Modules, locks and pass marks belong to the dashboards.

**T8. GSAP on public pages only.** `DECIDED`. Dashboards use short CSS transitions. People work there daily and should not wait for motion.

## Decided by Franklin on 29 December 2026

**T10. Sign-up signs the student in at once.** `DECIDED`. They confirm their email later, so nobody is lost on the way to checkout. The cost is that sign-up can reveal whether an email is already registered. Rate limits slow that down. "Forgot your password?" still never reveals it.

**T11. The pass line steps when pass marks differ.** `DECIDED`. One straight line when every module in view has the same mark, as drawn. Otherwise each column carries the line at its own mark.

**T12. Videos are streamed only.** `DECIDED`. The download switch drawn on video rows in `design/AdminBuilder.dc.html` is not built. Files keep theirs.

## Message to send Florence

Send this with the design link. It covers the defaults that change what gets built.

> Hello Florence,
>
> Your design is ready to look at. You can open the website, the student area and the admin area and click through them. The courses, prices and people you will see are samples, so please don't read anything into them.
>
> Before I start building, I need a few answers from you, because each one changes how the platform works:
>
> 1. Do students pay once for each course, or would you prefer a subscription?
> 2. How many one-on-one sessions should the higher plan include?
> 3. Should access to a course last forever, or end after a set time?
> 4. Will anyone besides you need to sign in as an admin?
> 5. For each course: what will someone be able to do afterwards, and what will they have made? I have drafted a page for all six, so please correct anything that doesn't match how you teach. Is CRM Management about the software, and Customer Relationship about dealing with people?
> 6. Do you have a logo and brand colours, and should the certificate carry a signature?
> 7. Are you happy with everything in my email of 24 December?
>
> If something in the design doesn't feel like Aptivance, tell me now, while it is quick to change.
>
> Franklin
