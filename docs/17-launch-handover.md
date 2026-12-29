# Launch and handover

## What Aptivance provides

| Item | Needed for | Lead time |
|---|---|---|
| Domain name | Phase 1, for email set-up | Same day |
| Paystack business account, verified | Phase 4 | Start at once |
| International payments request | Phase 4 | Paystack says to expect a reply within 48 working hours |
| US dollar account, if wanted | After launch is fine | Start early |
| Logo files and brand colours | Phase 0 | |
| At least one complete course: videos, files, questions, pass marks | Phase 3 | The four weeks start when content arrives |
| Words for About, Contact, FAQ and refund policy | Phase 6 | |
| For each course: promise, outcomes, what students finish with, who it is and is not for | Phase 6 | Ask early. This is what sells the course |
| Certificate wording and signature | Phase 6 | |
| Student quotes, with permission | Any time | The section stays hidden without them |

## Before launch

**Accounts**
- [ ] Every service account belongs to an Aptivance email, with Franklin as a member
- [ ] Two-step sign-in is on for each one, and recovery codes are with Florence

**Email**
- [ ] SPF, DKIM and DMARC pass for `mail.<domain>`
- [ ] `EMAIL_TEST_MODE=false` in production, and a real email has arrived in Gmail, Outlook and Yahoo
- [ ] The Resend webhook is receiving events

**Payments**
- [ ] Live keys are in production only
- [ ] The live webhook address is set, and the signing secret is saved
- [ ] One real purchase and refund has gone through from start to finish
- [ ] An international card has been tried, once Paystack approves it

**Data**
- [ ] Production has no seed data
- [ ] Backups are scheduled, and **one has been restored** into a test deployment. A backup nobody has restored is a guess
- [ ] The owner account works, and the bootstrap function now refuses to run

**Site**
- [ ] No placeholders. Search the database and code for `[`
- [ ] Privacy, terms and refund pages are live and approved by Florence
- [ ] The sitemap is in Search Console
- [ ] Error tracking and an uptime check send alerts to Franklin

## Backups

Turn on scheduled Convex backups for production, daily if the plan allows, including file storage metadata. R2 and Stream hold the media, and Convex backups do not include it. Keep Aptivance's original videos somewhere outside the platform.

Check what the current Convex plan includes before launch, and tell Florence if backups need a paid plan.

## Ownership transfer

Franklin confirmed to Florence that Aptivance has full ownership of the website, source code, database, course content and admin access. His message did not tie this to the final payment. Do not add that condition afterwards without agreeing it with her.

- [ ] Repository transferred to an Aptivance GitHub account
- [ ] Vercel, Convex, Cloudflare and Resend are owned by Aptivance
- [ ] Domain registered to Aptivance
- [ ] Paystack in Aptivance's name from the start
- [ ] A full database export handed over
- [ ] Every secret changed after the transfer
- [ ] Franklin's access is agreed in writing for the support year

## Costs after launch

Franklin pays for hosting at the start and tells Florence well before any cost moves to her. To keep that promise:

- [ ] Write down each service, its current plan, its limit, and today's usage
- [ ] Set a usage alert at 60% of each limit
- [ ] Review monthly and send Florence two lines

Video is usually the first to grow. Give Florence a figure based on real use after the first month, not a guess now.

## Training

One live session of about 90 minutes, recorded:

1. Build and publish a small course together. Florence drives.
2. Grade an assignment.
3. Create a plan and change a price.
4. Open times and add a meeting link.
5. Change the home banner.
6. Read the overview, and what each number means.
7. Find a student, and give access by hand.

Then the written guide: one page for each task above, with pictures, in Florence's words. Add "What to do when": a student paid but has no access, a video will not play, an email did not arrive, a refund is needed.

## Support year

Agree these with Florence before launch (D21, D22):

| Covered | Quoted separately |
|---|---|
| Fixing anything that does not work as this pack describes | New features and screens |
| Security updates | New integrations |
| Help using the platform | Entering course content |
| Backup checks | Third-party fees |

- [ ] Start and end dates are written down
- [ ] One address for requests
- [ ] Reply time agreed

## If something breaks

1. **Payments not granting access**: check the webhook log in Convex, then Paystack's webhook page. The reconcile job will catch up. Until then, use "Give access".
2. **No emails**: check the `resend` component's tables, then Resend's status, then the DNS records.
3. **Bad deploy**: roll back on Vercel first. Roll back Convex only if its functions changed.
4. **Suspected break-in**: change `AUTH_SERVER_SECRET` and the signing keys, delete all sessions, change Paystack and Resend keys, then find out how it happened. Tell Florence the same day.
