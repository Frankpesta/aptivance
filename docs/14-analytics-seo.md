# Numbers, search and speed

## What the admin sees

Covers FR-ADM-6. Ranges: 7, 30 and 90 days, and a custom range. A course filter applies to enrolments, revenue and completion. Days run midnight to midnight in Lagos.

| Number | How it is worked out |
|---|---|
| Revenue | Sum of `payments.amount` with `paidAt` in range, **including payments refunded later**, minus those with `refundedAt` in range. So a refund is taken off once, on its own day. Naira and dollars are never added together. Before Paystack's fees, and the label says so |
| New enrolments | Payments of kind `enrol` that were paid, plus access given by hand, by day |
| Website visits | Visitors for each day, added up. Someone who comes on three days counts three times |
| Students who finish | Enrolments in this course that are `completed`, divided by all enrolments that are not `revoked`. All time, not the range |
| Waiting for a grade | Submissions with status `submitted`, now |

Show the definition of each number behind a small "What is this?" button. Florence will use these for decisions, so she needs to know what they mean.

A completion rate for a course with fewer than 10 students shows as "7 of 9 finished", not a percentage.

`dailyStats` holds finished days. Today is counted live. That way the overview reads at most 91 rows. With a course chosen it reads `dailyCourseStats` instead. Visits have no course, so that number stays the same and says so.

## Counting visits

1. A small script on public pages sends the path to `/api/collect` with `navigator.sendBeacon`, once for each page view.
2. The route handler ignores known bots, sends from other origins, and signed-in admins.
3. It calls `analytics/collect.view` with the server secret, the path, the IP address and the browser name.
4. The mutation stores `visitorHash = SHA-256(settings.visitSalt + IP address + browser name)` and drops the rest. A scheduled action replaces `visitSalt` with new random bytes at midnight and the old one is not kept. So a hash cannot be turned back into a person, or followed from one day to the next.

No cookies are set and no IP address is stored. Mention this in the privacy policy. Rows are deleted after 35 days, once counted.

This measures traffic honestly but simply. It does not do campaigns, funnels or replays. If Florence starts paid adverts, add a dedicated tool then.

## Search engines

- Server-render every public page. Use `generateMetadata` for title, description, canonical link and share image.
- Titles: `{Course} | Aptivance`. Descriptions come from the course summary.
- `app/sitemap.ts` lists published courses and pages. `app/robots.ts` blocks `/learn`, `/admin`, `/api`, `/checkout` and `/verify/`.
- Structured data on course pages: `Course` with `provider`, `description` and `offers`. On the home page, `Organization`. Add `FAQPage` only for questions shown on the page. **No ratings or review data unless they are real.**
- A changed page address gets a permanent redirect.
- One `h1` on each page. Headings in order.
- Share images are made with `next/og`: the course promise in plum on white, with the portrait for its course.
- After launch: Google Search Console, submit the sitemap.

## Speed budgets

Measured on a mid-range Android phone over slow 4G, the way many students will visit.

| Measure | Public pages | Dashboards |
|---|---|---|
| Largest Contentful Paint | 2.5 s | 3.0 s |
| Interaction to Next Paint | 200 ms | 200 ms |
| Cumulative Layout Shift | 0.05 | 0.1 |
| JavaScript, compressed, first load | 160 KB, with GSAP later. Next.js and React alone use about 130 KB, so our own code gets about 30 KB | 220 KB |
| Lighthouse performance | 90 | not scored |

How:

- Public pages do not load the Convex client. They fetch on the server.
- GSAP is loaded with `next/dynamic` after the page is interactive.
- One font family, with `display: swap`. Preload only `latin`.
- Pictures through `next/image` with `sizes` set.
- The admin quiz editor, drag and drop, and charts load only on their own screens.
- Dashboard charts are hand-written SVG. No chart library is needed for one line and a few bars.

Run Lighthouse on every pull request that touches `app/(site)` and fail it below budget.
