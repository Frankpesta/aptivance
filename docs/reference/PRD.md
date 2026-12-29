# Product Requirements Document: Aptivance Learning Management System (LMS)

| Field | Value |
|---|---|
| Client | Florence, for Aptivance |
| Builder | Franklin Enunwa, Full-Stack Software Engineer |
| Document status | Draft v1, written 26 Dec 2026 |
| Commercial status | Quotation sent 23 Dec 2026; clarifications answered 24 Dec 2026; awaiting Florence's confirmation and the first payment |
| Price | ₦300,000, all features below included |

## How to read this document

Every requirement carries a source tag so it is clear who asked for it and whether it has been agreed.

| Tag | Meaning |
|---|---|
| **[FR-Q]** | Franklin's quotation email and PDF, 23 Dec 2026 |
| **[FL]** | Florence's reply with eight questions, 23 Dec 2026 (11:08 PM Lagos) |
| **[FR-R]** | Franklin's answers to Florence, 24 Dec 2026 (2:59 AM Lagos) |
| **[FR-B]** | Franklin's own brief for the project (23 Dec 2026), not sent to Florence in these words |
| **[PROPOSED]** | An implementation detail added in this PRD to make the spec buildable. Not yet discussed with Florence |
| **[OPEN]** | Undecided. Listed again in Section 17 |

Everything tagged [FR-Q] or [FR-R] has been put to Florence in writing. Florence has not yet replied to the 24 Dec answers, so nothing is formally signed off.

---

## 1. Overview

A professional, single-creator learning platform where Aptivance publishes and sells its courses, and students learn from a private dashboard after paying through Paystack. [FR-Q]

Franklin's intent is an "expert level LMS" built on his usual stack. [FR-B]

Aptivance will offer programmes across several professional fields, so courses are grouped into categories. [FL]

## 2. Goals

1. Let Aptivance create, publish and manage courses, categories and learning materials on its own, without needing a developer each time. [FL] [FR-R]
2. Sell access through Paystack, with access tiers set by the plan paid for (higher plans unlock one-on-one live sessions). [FR-Q] [FR-B]
3. Enforce structured progression: a student moves to the next module only after passing the previous one. [FR-Q]
4. Issue verifiable certificates on course completion. [FL] [FR-R]
5. Give Aptivance clear analytics on traffic, enrolments, revenue and completion. [FL] [FR-R]
6. Hand Aptivance full ownership of the platform, code, data and admin access. [FL] [FR-R]

### Non-goals

- Multiple course creators or an instructor marketplace. "This is a single-creator platform, so only you publish courses." [FR-Q] [FR-B]
- Native mobile apps. The website is mobile-friendly instead. [FR-Q] [PROPOSED as a non-goal]

## 3. Users and roles

| Role | Description | Source |
|---|---|---|
| Admin (creator) | Aptivance / Florence. Creates courses, grades work, manages plans, content and students. The only publisher. | [FR-Q] |
| Student | Signs up, pays, learns in a private dashboard, takes quizzes, submits assignments, earns certificates. | [FR-Q] |
| Visitor | Browses the public site, course catalogue and pricing before paying. | [FR-Q] |
| Certificate verifier | Anyone (for example an employer) who checks a certificate ID on the website. | [FR-R] |

Role-based access control separates admin and student areas. [FR-Q]

[OPEN] Florence writes "allow us" and "we", which suggests more than one Aptivance staff member may need admin logins. Whether to support several admin accounts (all with the same creator role) is not settled.

---

## 4. Functional requirements

### 4.1 Authentication and accounts

- FR-AUTH-1: Students can sign up and log in. [FR-Q]
- FR-AUTH-2: Secure logins with role-based access (admin vs student). [FR-Q]
- FR-AUTH-3: Password reset by email. [PROPOSED]
- FR-AUTH-4: Email verification on sign-up. [PROPOSED]
- FR-AUTH-5: Admin accounts are created by the owner only, never through public sign-up. [PROPOSED]

### 4.2 Course categories

- FR-CAT-1: Admin can create, rename and remove categories. [FL] [FR-R]
- FR-CAT-2: Each course is assigned to a category. [FR-R]
- FR-CAT-3: Students and visitors can browse Aptivance's programmes by field (category). [FL] [FR-R]
- FR-CAT-4: Removing a category that still has courses asks the admin to move them first. [PROPOSED]
- [OPEN] One category per course (as written in [FR-R]) or several.

### 4.3 Course management (admin)

- FR-CRS-1: Create, edit, publish, unpublish and delete courses. [FR-Q]
- FR-CRS-2: Organise each course into chapters/modules. [FR-Q]
- FR-CRS-3: Lessons can be video, text, PDF and other file types. [FR-Q]
- FR-CRS-4: Admin chooses, file by file, which materials students may download. Materials are not downloadable unless the admin turns it on. [FR-Q] [FR-B]
- FR-CRS-5: Admin can add new courses, categories and learning materials at any time without a developer. [FL] [FR-R]
- FR-CRS-6: Reorder modules and lessons. [PROPOSED]
- FR-CRS-7: Draft vs published state, so work in progress is hidden from students. [PROPOSED, implied by publish/unpublish]

### 4.4 Modules, progression and locks

- FR-MOD-1: Modules unlock in order. The next module opens only after the student passes the previous module's quiz, or after their assignment has been graded as passed. [FR-Q] [FR-B]
- FR-MOD-2: A student who fails retries until they pass before moving on. [FR-Q] [FR-B]
- FR-MOD-3: The student dashboard shows each module's state (locked, in progress, awaiting grading, passed). [PROPOSED]
- FR-MOD-4: Progress is saved per lesson and per module. [FR-Q, "see purchased courses and progress"]
- [OPEN] Whether a module with no quiz or assignment unlocks the next one when its lessons are completed.
- [OPEN] Whether there is a limit on retries or a cooldown between attempts. Current agreement is unlimited retries. [FR-Q]

### 4.5 Quizzes and assignments, grading

- FR-QZ-1: Admin can add a quiz or an assignment at the end of each module. [FR-Q]
- FR-QZ-2: Admin sets the pass mark. [FR-Q]
- FR-QZ-3: Quizzes are marked automatically against the pass mark. [PROPOSED, implied]
- FR-QZ-4: Students submit assignments (for example a file upload or written answer). [FR-Q, "submitted a task"]
- FR-QZ-5: Admin reviews and grades submitted assignments and leaves feedback for the student. [FR-Q]
- FR-QZ-6: Student is notified by email when a grade is released. [FR-Q]
- [OPEN] Quiz question types (multiple choice, true/false, short answer). Multiple choice and true/false are the [PROPOSED] minimum.
- [OPEN] Accepted assignment file types and maximum size.

### 4.6 Certificates

- FR-CERT-1: Students automatically receive a certificate when they successfully complete a course. [FL]
- FR-CERT-2: Completion means finishing all modules of the course. [FR-R]
- FR-CERT-3: The certificate is branded and downloadable as a PDF. [FR-R]
- FR-CERT-4: Each certificate carries a unique ID that can be verified on the website. [FR-R]
- FR-CERT-5: A public verification page takes a certificate ID and shows the student's name, course and issue date. [PROPOSED detail of FR-CERT-4]
- FR-CERT-6: Certificates are listed in the student's dashboard. [PROPOSED]
- [OPEN] Certificate design and wording (needs Aptivance branding and any signature or seal Aptivance wants shown).

### 4.7 Pricing plans and access

- FR-PLAN-1: Admin creates pricing plans and decides what each one unlocks, for example courses only, or courses plus one-on-one live sessions. [FR-Q]
- FR-PLAN-2: Access is based on the amount paid and what that amount offers; higher plans include one-on-one live sessions. [FR-B] [FR-Q]
- FR-PLAN-3: Access is granted automatically after a successful payment, based on the plan paid for. [FR-Q]
- FR-PLAN-4: Course content is protected so only paying students can view it. [FR-Q]
- [OPEN] Whether plans are one-time payments, recurring subscriptions, or both. The quotation says "pricing plans" and does not say recurring.
- [OPEN] Whether a plan covers one course, a bundle, a category or the whole catalogue, and whether access ever expires.
- [OPEN] Upgrades between plans (for example paying the difference) and refunds.

### 4.8 Payments (Paystack)

- FR-PAY-1: Secure checkout through Paystack. [FR-Q]
- FR-PAY-2: Payment confirmation emails to the student. [FR-Q]
- FR-PAY-3: Payment history for the student and the admin. [FR-Q]
- FR-PAY-4: Access is granted from Paystack's server-side confirmation (webhook plus transaction verification), not from the browser redirect alone. [PROPOSED]
- FR-PAY-5: International payments: students outside Nigeria can pay by international Visa and Mastercard once international payments are enabled on Aptivance's Paystack account. [FL] [FR-R]
- FR-PAY-6: Optional USD prices, only if Paystack approves USD for Aptivance's business. Franklin will guide Aptivance through that setup. [FR-R]
- Dependency: Aptivance owns the Paystack business account and completes Paystack's verification. [PROPOSED, follows from ownership]
- [OPEN] Whether Aptivance wants USD pricing shown at launch, and who applies to Paystack for it.

### 4.9 Live sessions

- FR-LIVE-1: Admin schedules and manages live sessions for the higher plans. [FR-Q]
- FR-LIVE-2: Eligible students can book or join live sessions from their dashboard. [FR-Q]
- FR-LIVE-3: Email notifications for upcoming sessions. [FR-Q]
- FR-LIVE-4: Students on plans without live sessions cannot see or book them. [PROPOSED, follows FR-PLAN-2]
- [OPEN] Which video tool hosts the sessions (for example Google Meet or Zoom links added by the admin, or something embedded).
- [OPEN] How booking works: admin-set time slots that students pick, or admin-scheduled sessions students simply join.

### 4.10 Student dashboard

- FR-DASH-1: See purchased courses and progress. [FR-Q]
- FR-DASH-2: Locked and unlocked modules as in Section 4.4. [FR-Q]
- FR-DASH-3: Download materials the admin marked as downloadable. [FR-Q]
- FR-DASH-4: Book or join live sessions if the plan includes them. [FR-Q]
- FR-DASH-5: View grades, feedback and certificates. [FR-Q] [FR-R]
- FR-DASH-6: Email notifications for grades, new content and upcoming sessions. [FR-Q]

### 4.11 Admin dashboard

- FR-ADM-1: All course, module, quiz, assignment and grading tools in Sections 4.3 to 4.5. [FR-Q]
- FR-ADM-2: Manage categories (Section 4.2). [FR-R]
- FR-ADM-3: Manage pricing plans (Section 4.7) and live sessions (Section 4.9). [FR-Q]
- FR-ADM-4: View students, payments, progress and results. [FR-Q]
- FR-ADM-5: Manage front-facing content: homepage banner, text, testimonials, FAQs and course listings. [FR-Q]
- FR-ADM-6: Analytics section (Section 4.12). [FL] [FR-R]

### 4.12 Analytics

The admin dashboard includes a section showing: [FL] [FR-R]

- Website traffic
- Course enrolments
- Revenue
- Course completion rates (student completion statistics)

Implementation notes [PROPOSED]:
- Enrolments, revenue and completion come from the platform's own database and Paystack records.
- Website traffic needs a web analytics service (for example Vercel Web Analytics or Plausible) whose numbers are shown in the admin dashboard.
- Filters by date range and by course.

### 4.13 Public website

- FR-WEB-1: Pages: Homepage, About, course catalogue, course detail pages, Pricing and Contact. [FR-Q]
- FR-WEB-2: Course catalogue browsable by category. [FL] [FR-R]
- FR-WEB-3: Public certificate verification page. [FR-R]
- FR-WEB-4: Mobile-friendly, fast and search-engine friendly. [FR-Q]
- FR-WEB-5: Contact page with a contact form that emails Aptivance. [PROPOSED]

### 4.14 Email notifications

All [FR-Q] unless marked:
- Payment confirmation
- Grade released (with feedback)
- New content added
- Upcoming live session
- Certificate issued [PROPOSED]
- Account emails: verification and password reset [PROPOSED]

---

## 5. Non-functional requirements

| ID | Requirement | Source |
|---|---|---|
| NFR-1 | Mobile-friendly, responsive on phones, tablets and desktops | [FR-Q] |
| NFR-2 | Fast page loads | [FR-Q] |
| NFR-3 | Search-engine friendly (server-rendered public pages, metadata, sitemap) | [FR-Q] |
| NFR-4 | Secure logins and role-based access | [FR-Q] |
| NFR-5 | Paid content is only reachable by entitled students (signed, short-lived URLs for videos and files) | [FR-Q], method [PROPOSED] |
| NFR-6 | Scales as students, courses and videos grow; hosting capacity grows with it (see Section 7) | [FR-R] |
| NFR-7 | Regular database backups | [PROPOSED] |
| NFR-8 | No card data stored on the platform; Paystack handles all card details | [PROPOSED] |
| NFR-9 | Basic accessibility: keyboard use, readable contrast, captions where provided | [PROPOSED] |

## 6. Technology stack

- Next.js, TypeScript and Tailwind CSS, described to Florence as "a modern stack". [FR-Q] [FR-B]
- Paystack for payments. [FR-Q]
- Database, file and video storage, email and analytics providers. [OPEN] To be picked during build. The choice affects hosting costs (Section 7).

## 7. Hosting, infrastructure and costs

- Franklin covers the initial hosting costs to get the platform started, so Aptivance pays nothing for hosting at launch. [FR-R]
- As students grow and more courses and videos are added, the platform will need more hosting capacity, and recurring costs may come in at that point. [FR-R]
- Franklin will tell Aptivance well in advance, and explain what is needed, before any cost applies. [FR-R]
- Deployment and connecting Aptivance's domain are included. [FR-Q]
- Aptivance buys the domain name. [FR-Q]

How this was settled: Franklin's first draft said hosting was not included and Aptivance would pay providers directly. A second draft said Aptivance would not need to worry about hosting at all. The version sent on 24 Dec is the one above: Franklin covers the start, and recurring costs may come later.

- [OPEN] Whose name the hosting, database and storage accounts sit in while Franklin pays for them, and how they move to Aptivance. This needs to match the ownership promise in Section 8.
- [OPEN] The usage level at which recurring costs start, and roughly what they would be.

## 8. Ownership

Confirmed to Florence: Aptivance will have full ownership of the website, source code, database, course content and administrator access. [FL] [FR-R]

[PROPOSED] Handover checklist: code repository transferred to or shared with an Aptivance account, admin credentials handed over, database export available on request, Paystack account in Aptivance's name from the start.

Note: Franklin's sent reply confirms ownership without tying it to the final payment. (An earlier draft said "after the final payment", but that wording was not sent.)

## 9. Client responsibilities

- Buy the domain name. [FR-Q] [FR-B]
- Provide course content, branding (logo, colours) and website text. [FR-Q]
- Set up and verify the Paystack business account, and enable international payments (and USD, if wanted). [FR-R] [PROPOSED as client task]

## 10. Timeline and milestones

- The platform will be completed within four weeks of the first payment and receipt of Aptivance's content. [FR-R] Franklin's words: "Just four weeks is enough ie month max." [FR-B]

Proposed milestone plan [PROPOSED], counted from the start date (first payment plus content received):

| Week | Milestone |
|---|---|
| 1 | Design of public site and dashboards; auth, roles, database; categories and course builder |
| 2 | Lessons, file and video handling, download controls; quizzes, assignments, grading, module locks |
| 3 | Paystack plans, checkout, webhooks and access; live sessions; certificates and verification page; emails |
| 4 | Analytics, front-facing content management, testing, revisions round 1, deployment to Aptivance's domain, training |
| After launch | Revisions round 2 if needed; one year of support begins |

## 11. Revisions

Two rounds of revisions are included. [FR-R]

[OPEN] What counts as a revision (changes within the agreed scope) versus a new feature.

## 12. Training and handover

- A live walkthrough session on managing courses, students and website content. [FL] [FR-R]
- A short written guide. [FR-R]

## 13. Support

- One year of free technical support after launch. [FL] [FR-R] [FR-B]
- [OPEN] What support covers (bug fixes, security updates, help using the platform) and what is billed separately (new features). Expected response time.

## 14. Commercial terms

- Total: ₦300,000. [FR-Q]
- First payment, 50% (₦150,000), before work begins. [FR-Q]
- Final payment, 50% (₦150,000), on completion. [FR-Q]
- Florence's four new features (certificates, categories, analytics, international payments) are included in the ₦300,000. [FR-R]
- Work starts once Florence confirms and the first payment is made. [FR-Q] [FR-R]
- Payment details are on the quotation PDF and are not repeated here.

## 15. Acceptance criteria (summary)

The project is complete when, on Aptivance's domain: [PROPOSED]

1. A visitor can browse categories and courses, pick a plan and pay through Paystack (local card and international card).
2. Access is granted automatically for the plan paid for, and content outside the plan stays locked.
3. A student cannot open module N+1 until module N's quiz is passed or its assignment is graded as passed; failing allows a retry.
4. The admin can create a category, a course, modules, lessons, a quiz with a pass mark and an assignment, without developer help.
5. The admin can grade an assignment with feedback, and the student gets an email.
6. Completing all modules issues a branded PDF certificate whose ID verifies on the public page.
7. Downloads work only for files the admin marked downloadable.
8. Higher-plan students can book or join a live session; others cannot.
9. The analytics section shows traffic, enrolments, revenue and completion rates.
10. The admin can edit homepage banner, text, testimonials and FAQs.
11. Training session held and written guide delivered.

## 16. Dependencies

- Domain purchased by Aptivance. [FR-Q]
- Course content, branding and website text from Aptivance. [FR-Q]
- Paystack business account verified; international payments enabled; USD approval if wanted. [FR-R]
- Florence's confirmation of the 24 Dec answers and the first payment. [FR-R]

## 17. Open questions

| # | Question | Who decides |
|---|---|---|
| 1 | Florence has not yet replied to the 24 Dec answers. Is the scope accepted? | Florence |
| 2 | Are pricing plans one-time, recurring subscriptions, or both? Do they cover one course, bundles or everything? Does access expire? | Florence, with Franklin |
| 3 | Upgrade path between plans and refund policy | Florence |
| 4 | Should more than one Aptivance staff member have admin logins? | Florence |
| 5 | One category per course, or several? | Florence |
| 6 | Live sessions: which tool (Meet, Zoom, other), and how booking works | Florence, with Franklin |
| 7 | Does a module with no quiz or assignment unlock the next one on completion? Any retry limits? | Florence |
| 8 | Quiz question types; assignment file types and size limits | Florence, with Franklin |
| 9 | Certificate design, wording, signature or seal | Florence |
| 10 | USD pricing at launch, and who applies to Paystack | Florence |
| 11 | Which providers for database, video/file storage, email and traffic analytics | Franklin |
| 12 | Whose name the hosting accounts are in while Franklin pays, and how they transfer, to match full ownership | Franklin, then confirm with Florence |
| 13 | At what usage recurring hosting costs start, and the rough amount | Franklin |
| 14 | What one year of support covers, and response times | Franklin, then confirm with Florence |
| 15 | What counts as a revision versus a new feature | Franklin, then confirm with Florence |

## 18. Source record

| Date (Lagos) | From | What |
|---|---|---|
| 23 Dec, 10:47 PM | Franklin (own brief) | Expert-level LMS on his usual stack; admin uploads and manages courses and front-facing parts; Paystack; access by amount paid, higher pay gets one-on-one live sessions; modules unlock after passing quiz or graded task, retry on failure; optional downloads; single creator; ₦300,000 half up front, half on completion; client buys domain |
| 23 Dec, 10:50 PM | Franklin to Florence | Quotation email with full feature list; PDF version made the same evening |
| 23 Dec, 11:08 PM | Florence to Franklin | Happy with the direction; asks for certificates, categories, international payments, analytics; asks about ownership, hosting, training and support, timeline and revisions; confirms she wants to add courses, categories and materials herself |
| 24 Dec, 2:59 AM | Franklin to Florence | Yes to all four features within ₦300,000; full ownership; Franklin covers initial hosting, recurring costs may come later with notice; live walkthrough plus written guide; one year free support; four weeks from first payment and content; two rounds of revisions |
| 24 Dec to 26 Dec | — | No further mail from Florence found |
