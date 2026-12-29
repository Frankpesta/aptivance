# Product specification

Every requirement from the PRD, with the same ID. "Doc" points to how it is built.

**Source tags**: `Q` Franklin's quotation, 23 Dec 2026. `FL` Florence's questions, 23 Dec. `R` Franklin's answers, 24 Dec. `B` Franklin's own brief. `P` proposed in the PRD and not yet discussed with Florence. `NEW` added in this pack because the spec cannot be built safely without it.

## Purpose

Aptivance publishes and sells professional courses in several fields. Students pay, learn in a private dashboard, and move to the next module only after passing the one before. They finish with a certificate that can be checked online. Aptivance runs all of it without a developer and owns everything.

## People

| Role | Can |
|---|---|
| Visitor | Browse the site, catalogue and pricing. Check a certificate |
| Student | Buy, learn, take quizzes, submit assignments, book sessions if their plan includes them, download certificates |
| Admin | Everything to do with content, grading, plans, sessions, students, website and numbers |
| Owner | An admin who can also add and remove admins |

**Not in scope**: other course creators or a marketplace, native mobile apps, subscriptions, group classes, discussion forums, discount codes. The last four are not in the PRD. Quote them separately if asked.

## Accounts

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-AUTH-1 | Students sign up and sign in | Q | 05 |
| FR-AUTH-2 | Secure sign-in with separate admin and student access | Q | 05 |
| FR-AUTH-3 | Password reset by email | P | 05 |
| FR-AUTH-4 | Email verification on sign-up | P | 05 |
| FR-AUTH-5 | Admin accounts are created by the owner only | P | 05 |

## Fields (categories)

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-CAT-1 | Admin creates, renames and removes categories | FL R | 06 |
| FR-CAT-2 | Each course has a category | R | 04 |
| FR-CAT-3 | Anyone can browse by category | FL R | 11 |
| FR-CAT-4 | Removing a category with courses asks the admin to move them first | P | 06 |

The interface calls these "fields", because that is how Florence describes them. The database says `categories`.

## Courses

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-CRS-1 | Create, edit, publish, unpublish and delete courses | Q | 06 |
| FR-CRS-2 | Organise a course into modules | Q | 04 |
| FR-CRS-3 | Lessons can be video, text, PDF and other files | Q | 13 |
| FR-CRS-4 | Admin allows downloads file by file. Off unless turned on | Q B | 13 |
| FR-CRS-5 | Admin adds courses, categories and materials without a developer | FL R | 11 |
| FR-CRS-6 | Reorder modules and lessons | P | 06 |
| FR-CRS-7 | Draft and published states | P | 04 |

## Modules and unlocking

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-MOD-1 | The next module opens only after the quiz is passed or the assignment is graded as passed | Q B | 07 |
| FR-MOD-2 | A student who fails tries again until they pass | Q B | 07 |
| FR-MOD-3 | The dashboard shows each module as locked, in progress, awaiting a grade, or passed | P | 07 |
| FR-MOD-4 | Progress is saved for each lesson and module | Q | 07 |

## Quizzes, assignments, grading

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-QZ-1 | A module can end with a quiz or an assignment | Q | 07 |
| FR-QZ-2 | Admin sets the pass mark | Q | 07 |
| FR-QZ-3 | Quizzes are marked automatically | P | 07 |
| FR-QZ-4 | Students submit a file or written answer | Q | 07 |
| FR-QZ-5 | Admin grades and leaves feedback | Q | 07 |
| FR-QZ-6 | Student is emailed when a grade is released | Q | 09 |

## Certificates

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-CERT-1 | Issued automatically on completion | FL | 07 |
| FR-CERT-2 | Completion means every module is passed | R | 07 |
| FR-CERT-3 | Branded PDF download | R | 07 |
| FR-CERT-4 | Unique ID that can be checked on the website | R | 07 |
| FR-CERT-5 | Public page shows name, course and issue date | P | 11 |
| FR-CERT-6 | Listed in the student dashboard | P | 11 |

## Plans and access

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-PLAN-1 | Admin creates plans and chooses what each unlocks | Q | 08 |
| FR-PLAN-2 | Access follows the amount paid. Higher plans include one-on-one sessions | B Q | 08 |
| FR-PLAN-3 | Access is granted automatically after payment | Q | 08 |
| FR-PLAN-4 | Only paying students can view content | Q | 13 |

## Payments

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-PAY-1 | Paystack checkout | Q | 08 |
| FR-PAY-2 | Confirmation email | Q | 09 |
| FR-PAY-3 | Payment history for student and admin | Q | 11 |
| FR-PAY-4 | Access comes from Paystack's server confirmation, not the browser return | P | 08 |
| FR-PAY-5 | International Visa and Mastercard, once enabled on Aptivance's account | FL R | 08 |
| FR-PAY-6 | US dollar prices, only if Paystack approves | R | 08 |

## Live sessions

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-LIVE-1 | Admin schedules and manages sessions | Q | 06 |
| FR-LIVE-2 | Eligible students book or join from the dashboard | Q | 11 |
| FR-LIVE-3 | Email before a session | Q | 09 |
| FR-LIVE-4 | Students without the right plan cannot see or book sessions | P | 06 |

FR-LIVE-4 in practice: the page explains the feature and offers the upgrade. It never lists open times.

## Student dashboard

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-DASH-1 | Purchased courses and progress | Q | 11 |
| FR-DASH-2 | Locked and unlocked modules | Q | 11 |
| FR-DASH-3 | Download permitted materials | Q | 13 |
| FR-DASH-4 | Book or join live sessions | Q | 11 |
| FR-DASH-5 | Grades, feedback and certificates | Q R | 11 |
| FR-DASH-6 | Emails for grades, new content and sessions | Q | 09 |

## Admin dashboard

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-ADM-1 | Course, module, quiz, assignment and grading tools | Q | 11 |
| FR-ADM-2 | Manage categories | R | 11 |
| FR-ADM-3 | Manage plans and live sessions | Q | 11 |
| FR-ADM-4 | View students, payments, progress and results | Q | 11 |
| FR-ADM-5 | Edit banner, text, testimonials, FAQs and course listings | Q | 11 |
| FR-ADM-6 | Analytics: traffic, enrolments, revenue, completion | FL R | 14 |

## Public website

| ID | Requirement | Source | Doc |
|---|---|---|---|
| FR-WEB-1 | Home, About, catalogue, course pages, Pricing, Contact | Q | 11 |
| FR-WEB-2 | Catalogue by category | FL R | 11 |
| FR-WEB-3 | Certificate check page | R | 11 |
| FR-WEB-4 | Works on phones, fast, found by search engines | Q | 14 |
| FR-WEB-5 | Contact form that emails Aptivance | P | 09 |
| FR-WEB-7 | Public pages sell what a person will gain and learn. The learning system is shown only in the dashboards | Franklin, 26 Dec 2026 | 10, 11 |
| FR-WEB-6 | Privacy policy and terms pages | NEW | 17 |

## Quality

| ID | Requirement | Source | Doc |
|---|---|---|---|
| NFR-1 | Responsive on phones, tablets and desktops | Q | 10 |
| NFR-2 | Fast page loads | Q | 14 |
| NFR-3 | Search-engine friendly | Q | 14 |
| NFR-4 | Secure sign-in and roles | Q | 05, 15 |
| NFR-5 | Paid content uses signed, short-lived links | Q P | 13 |
| NFR-6 | Scales with students, courses and videos | R | 03, 04 |
| NFR-7 | Regular database backups | P | 17 |
| NFR-8 | No card data on the platform | P | 08 |
| NFR-9 | Keyboard use, readable contrast, captions where provided | P | 15 |

## Commercial facts that shape the build

- ₦300,000 in total, including certificates, categories, analytics and international payments. Half before work starts, half on completion.
- Four weeks from the first payment **and** receipt of content. Two rounds of revisions. One year of support.
- Aptivance buys the domain. Franklin covers initial hosting, and tells Aptivance well before any recurring cost applies.
- Aptivance owns the website, source code, database, course content and admin access.
