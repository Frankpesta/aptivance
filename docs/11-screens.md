# Screens

Each screen names its design file, its data, and the states the design does not draw. Match the design at 1440 and 390 px.

The design files are the working source of the approved mock-ups. Read them for exact sizes, colours and copy. Their markup uses inline styles and a preview format (`x-dc`, `sc-for`, `sc-if`), so **rebuild the screens with our own components. Do not copy the markup.**

## Public site

### What every public page must do

Tell a visitor what they will gain and what they will learn. How the platform works is for the dashboards. If a sentence would only interest someone comparing learning systems, cut it.

### Home, `/`, `design/Main.dc.html`

| Section | Job | Data |
|---|---|---|
| Hero: "Be the one who..." | Let the visitor pick who they want to be. Choosing a portrait changes the headline, the line below and the course link | One entry for each course: `content/public.site`, key `home.people` |
| Same Monday. Different you | Show the change in four ordinary moments | `home.monday` |
| What do you want to be good at? | What each course teaches, what you finish with, who it suits | All six courses by name: `skills`, `finishWith`, `goodFor` |
| Leave with work you can put on the table | Show the work itself | Drawn samples. Captions from `finishWith` |
| Where one good skill can take you | Up, across, out, forward | Fixed |
| Bring the problem on your desk | One-to-one help as a benefit | Fixed. Hidden if no published plan has live sessions |
| Proof that speaks for you | The certificate as something you can use | Fixed example |
| One student's story | Real proof | One published testimonial. **Hidden until there is a real one** |
| What you may be wondering | Answer real doubts, honestly | Published FAQs |
| Close, with the frieze | One action | Fixed |

The hero must work with the keyboard, and the headline change is announced. On the server, render the first portrait as chosen so the page is complete without JavaScript.

A course that is not published does not appear anywhere on this page. If the list grows past eight courses, switch the tabs to fields.

### Courses, `/courses`, `design/Courses.dc.html`

Each card leads with the course's `promise` ("Run a project from first idea to finished job"). The course title comes second, and what you finish with third. Search covers promise, title, outcomes and field, so "inbox" finds Executive Assistance.

Field buttons and search update the address (`?field=sales-and-customers&q=follow-up`), so a view can be shared and the back button works. With no results: "Nothing matches that yet. Clear the search or pick another group." With no courses at all: "The first courses are on their way", and the contact link.

### Course, `/courses/[slug]`, six files in `design/`

One template, six pages. `Course.dc.html` is Project Management. The others are `CourseLead`, `CourseEA`, `CourseCRM`, `CourseCustomer` and `CoursePrompt`. Copy is in `18-courses.md`.

In order: the promise, what you can do by the end, the work you make, what each part gives you, who it is for and who should pick something else, three courses that go well with it, then plans.

"Pick something else if" is there on purpose. It earns trust and prevents refunds. Do not remove it to fill space.

The button changes with the visitor:

| Visitor | Button |
|---|---|
| Not enrolled | Start for ₦45,000 (lowest plan price) |
| Enrolled | Continue learning |
| Completed | See your certificate |

### Prices, `/pricing`, `design/Pricing.dc.html`

Plans are described by the situation they suit, then by what the person gets. The currency switch appears only when dollars are on. Prices belong to a course, so choosing a plan goes to the course list, or straight to checkout when arriving from a course page (`?course=slug`). The design links straight to sign-in as a stand-in.

"Nothing renews" and "add Live later" depend on defaults D2 and D6. Change the words if Florence decides otherwise.

### Checkout, `/checkout/[courseSlug]`, not drawn

Course, plan choice, total, and one button: "Pay ₦45,000 with Paystack". Signed-out visitors sign in or sign up first and come back here with the plan still chosen. Under the button: "You will finish on Paystack's secure page. We never see your card." Links to the terms and the refund policy.

### Check a certificate, `/verify`, `design/Verify.dc.html`

`/verify` is the empty form. The design shows a finished check. `/verify/[code]` is the result, and is what the QR code opens. Three results: valid, withdrawn, not found.

### About, Contact, Sign in

`design/About.dc.html`, `Contact.dc.html`, `SignIn.dc.html`. Everything in `[brackets]` needs Florence's real words. Do not launch with any left. "Forgot your password?" goes to `/forgot-password`, which is not drawn: use the sign-in layout with one field.

The contact form asks what the person wants to change, not what their enquiry is about. On success, replace the form with "Message sent. We will reply to {email}." Add a hidden field to catch bots and a rate limit of 5 an hour for each IP.

## Student area

Petal sidebar. On phones it becomes a two-column menu at the top, collapsed behind a "Menu" button.

### Home, `/learn`, `design/StudentHome.dc.html`

`learning/student.home`. The main panel shows the course opened most recently.

| State | Shows |
|---|---|
| No courses | "You have not enrolled yet", and a button to browse |
| Awaiting a grade | The module column at its last height, with "With your tutor" |
| Course finished | The panel turns to the certificate |
| Email not confirmed | A banner above everything, with "Send the link again" |
| More than 12 modules | Columns scroll sideways, with the current one in view |

The greeting uses the visitor's local time.

### Course outline, `/learn/[courseSlug]`, not drawn

The module list from the lesson page's side panel, full width, every module with its state and lessons. "My course" in the sidebar opens this for the latest course.

### Lesson, `/learn/[courseSlug]/[lessonId]`, `design/Lesson.dc.html`

- Three kinds of lesson: video, text (Markdown, cleaned before display), and a file shown in the page.
- The video keeps the student's place.
- A lesson is marked done by the button, or by itself when 90% of the video has played.
- A file that cannot be downloaded has "Open". One that can has "Download".
- At the end: "Next lesson", or the quiz.
- Locked address typed by hand: "This module opens when you pass {previous module}", and a button there.

### Quiz, `/learn/.../assessment/[id]`, `design/Quiz.dc.html`

One question at a time. Keyboard: number keys choose, Enter goes on. Answers save as they are chosen. If the connection drops, show "Saved on this device. We will send it when you are back online" and keep going. Leaving is safe, and coming back continues.

### Assignment, same address, not drawn

The brief, a text box, a file area, "Send to my tutor". Then: "Sent on Friday 15 January. We will email you when it is graded." After a grade: score column against the pass mark, the feedback, and "Send a new version" if it did not pass.

### Live sessions, `/learn/live`, `design/LiveSessions.dc.html`

Show credits left: "3 of 4 sessions left". States: no eligible plan (explain and offer the upgrade), no credits left, no open times ("No times are open this week. We will email you when new ones are added"). Times are shown in the student's own time zone, with "Lagos time" beside them when it differs.

The design gives two sessions in the same week as an example of booking ahead. The "Join session" button is disabled until 10 minutes before, and says when it will work. Pressing it asks the server for the link. "Change time" moves the booking.

### Grades and certificates, `/learn/results`, `design/Results.dc.html`

One table for each course. A certificate panel for each one earned. While the PDF is being made: "Your certificate is being prepared. This takes about a minute."

### Payments, `/learn/payments`, `design/Payments.dc.html`

Own payments. "Receipt" opens a print page with the reference, course, plan, amount, date and Aptivance's details. The upgrade panel appears only for a course that has a higher plan.

### Account, `/learn/account`, not drawn

Name, with a note that it is printed on certificates. Phone, country, password. "Sign out of other devices." Admins get the same page at `/admin/account`. Both are opened from under the person's name in the sidebar.

## Admin area

Kola sidebar. The Grading item shows how many are waiting.

### Overview, `/admin`, `design/AdminHome.dc.html`

See `14-analytics-seo.md` for how each number is worked out. States: no data yet ("Numbers appear here after your first enrolment"), and today's part-day marked as such. Dollar revenue, if any, is on its own line.

### Courses and fields, `/admin/courses`, `design/AdminCourses.dc.html`

Drag to reorder, with "Move up" and "Move down" for keyboards. Removing a field that has courses opens a dialog listing them, with a "Move to" choice.

### Course builder, `/admin/courses/[id]`, `design/AdminBuilder.dc.html`

- Text saves as they type, after a one-second pause, with "Saved" shown quietly. Publishing is always a button.
- Tabs: Modules, Details, Prices. Details holds the title, field, cover, and everything the public page sells with: promise, home page skills, outcomes, the work they make, what students finish with, the closing line, who it is for, and who should pick something else. Each module has a "What this lets students do" box. Give each a one-line example, because this wording decides whether people buy.
- Video rows have no download switch (T12). File rows do.
- The quiz editor opens in a side panel. "Try it as a student" runs it without saving.
- Video upload shows real progress, survives moving to another module, and warns before the tab is closed.
- "Publish" lists every problem with a link to each.
- "Email enrolled students about this" is a tick box in the publish dialog, off by default.

### Grading, `/admin/grading`, `design/AdminGrading.dc.html`

Oldest first. The column moves as the score is typed. "Release grade" sends the email and opens the next one in the queue. Feedback being written is kept if the page closes. Nothing waiting: "All caught up. New work appears here as students send it."

If two admins open the same submission, the second to release sees "Already graded by {name}".

### Students, `/admin/students`, `design/AdminStudents.dc.html`

Search and filters by course, plan and status. A student's page (not drawn) shows enrolments, module columns, tries, payments and sessions, with "Give access", "End access" and "Suspend", each asking for a reason.

### Plans, `/admin/plans`, `design/AdminPlans.dc.html`

Add to the design: number of live sessions, access length, and which courses the plan covers. A price change asks to be confirmed and states that it affects new payments only.

### Live sessions, `/admin/live`, `design/AdminLive.dc.html`

Week view with previous and next. "Add open times" makes one time or a weekly pattern. A booking without a meeting link is marked, and the admin is emailed 24 hours before if it is still missing.

### Website, `/admin/website`, `design/AdminSite.dc.html`

Tabs: Banner (one headline ending, line and course for each portrait), Page text, Testimonials, Questions, Course order. The preview updates as they type. Nothing changes on the site until "Publish changes". Testimonials need a tick for "This student agreed to be quoted".

### Team, `/admin/team`, not drawn, owner only

Admins, invitations waiting, invite, remove. Global settings are here too: US dollar prices and support email.
