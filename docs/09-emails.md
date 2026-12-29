# Emails

Resend delivers. `@convex-dev/resend` queues, batches and retries. React Email 6 builds the templates.

## Import from `react-email`

Since version 6, every component and `render` come from the single `react-email` package. `@react-email/components` is deprecated. Older tutorials are wrong on this point.

```tsx
import { Body, Button, Container, Head, Html, Preview, Text, render } from "react-email";
```

## Set-up

```ts
// convex/convex.config.ts
import { defineApp } from "convex/server";
import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";
import r2 from "@convex-dev/r2/convex.config.js";

const app = defineApp();
app.use(resend);
app.use(rateLimiter);
app.use(r2);
export default app;
```

```ts
// convex/emails/client.ts
import { components, internal } from "../_generated/api";
import { Resend } from "@convex-dev/resend";

export const resend: Resend = new Resend(components.resend, {
  testMode: process.env.EMAIL_TEST_MODE !== "false",
  onEmailEvent: internal.emails.events.onEvent,
});
```

`testMode` is on by default. While it is on, nothing is sent: `convex/emails/queue.ts` keeps each email in the `devOutbox` table, and `pnpm exec convex run dev/outbox:latest '{"to":"..."}'` prints the newest, with their links. **Set `EMAIL_TEST_MODE=false` in production only.** Forgetting this is the most likely reason that no email arrives at launch.

Mount `resend.handleResendEventWebhook` at `/webhooks/resend` in `convex/http.ts`, and turn on all `email.*` events in Resend.

## How one is sent

```
mutation changes data
  -> ctx.scheduler.runAfter(0, internal.emails.send.gradeReleased, { submissionId })
       "use node" action: loads the data, renders HTML and plain text
         -> internal mutation: resend.sendEmail({ ..., idempotencyKey })
```

- Send only from the server, and only by ID. A browser never passes an address, a subject or text to send.
- `idempotencyKey` comes from the event, such as `grade:<submissionId>`. A repeat returns the first email.
- Send plain text as well as HTML.
- Load the data when sending, not when scheduling, so a cancelled session sends no reminder.

## The emails

| Template | To | When | Key | Subject |
|---|---|---|---|---|
| `VerifyEmail` | Student | Sign-up | `verify:<tokenId>` | Confirm your email for Aptivance |
| `AccountExists` | Student | Sign-up with a known email | `exists:<userId>:<hour>` | You already have an Aptivance account |
| `ResetPassword` | Anyone | Request | `reset:<tokenId>` | Reset your Aptivance password |
| `PasswordChanged` | Anyone | Change or reset | `pwchanged:<userId>:<time>` | Your password was changed |
| `AdminInvite` | New admin | Owner invites | `invite:<tokenId>` | You are invited to manage Aptivance |
| `PaymentReceived` | Student | Fulfilled | `payment:<paymentId>` | You are enrolled in {course} |
| `PaymentRefunded` | Student | Refund | `refund:<paymentId>` | Your refund for {course} |
| `GradeReleased` | Student | Release | `grade:<submissionId>:<gradedAt>` | Your {module} assignment has been graded |
| `NewContent` | Enrolled students | Admin chooses to notify | `content:<batchId>:<userId>` | New in {course} |
| `SessionBooked` | Student, admin | Booked | `booked:<bookingId>:<role>` | Your session is booked for {date} |
| `SessionChanged` | Student | Moved or cancelled | `changed:<bookingId>:<time>` | Your session on {date} has changed |
| `SessionReminder` | Student | 24 hours and 1 hour before | `remind:<bookingId>:<24h or 1h>` | Your session is tomorrow / in an hour |
| `NewTimes` | Students with credits left | Admin adds times after none were open | `times:<batchId>:<userId>` | New times are open for your sessions |
| `CertificateIssued` | Student | PDF ready | `cert:<certificateId>` | Your certificate for {course} |
| `ContactMessage` | Aptivance | Contact form | `contact:<messageId>` | {name} asked about {topic} |
| `AdminAlert` | Admins | Payment needs review, dispute, email bounce | `alert:<kind>:<id>` | Needs your attention: {thing} |

**New content** (FR-DASH-6) is a choice the admin makes when publishing: "Email 212 enrolled students". It is never automatic, because an admin fixing five typos should not send five emails.

**Grade emails** show the score, the feedback and what happens next. When the work did not pass, the subject stays neutral and the first line says what to do.

**Session emails** give the time in Lagos time and say so. They carry an `.ics` link. If the student's country is not Nigeria, add their dashboard link, which shows the time in their own time zone.

## Layout

One shared `EmailLayout`. 600 px wide, white, one column.

- The logo as a hosted PNG with alt text. SVG does not show in many email apps.
- Font stack `'Familjen Grotesk', 'Trebuchet MS', Arial, sans-serif`. Most email apps will use the fallback, so check it looks right.
- A Kola `#46122F` button with white text, at least 44 px tall. The full link in plain text under it.
- Colours written as hex. No CSS variables.
- A footer with why they received it, the support address, and Aptivance's postal address once Florence supplies it.

`NewContent` is the only one that is not strictly about the student's own activity. Give it an unsubscribe link and a `List-Unsubscribe` header, and store the choice in `users.emailNewContent`.

## Writing

Say the news in the first line. One button. No greeting beyond the name. For example, `PaymentReceived`:

> Tunde, you are enrolled in Project Management.
>
> You paid ₦95,000 for the Learn + Live plan on 14 December 2026. Your payment reference is apt_9f2c...
>
> Module 1 is open now. You also have 4 one-on-one sessions to book.
>
> [Start module 1]

## Delivery

- Send from a subdomain, `mail.<domain>`, with SPF, DKIM and DMARC records in place. Start DMARC at `p=none` and tighten it after two weeks of clean reports.
- Warm up by sending account emails first. Do not send `NewContent` to a large list in the first week.
- On a hard bounce, set `users.emailBouncedAt`, show the student a banner, and stop sending.
- The component keeps finished emails until you delete them. The clean-up job does that daily.

## Tests that must exist

- Every template renders with the longest realistic name, course and feedback.
- User text (names, feedback, contact messages) is escaped.
- The same event run twice queues one email.
- A cancelled session sends no reminder.
