# The design

27 screens. Use the three kinds of file together:

1. **`screenshots/`** shows how each screen looks. Look here first. `desktop/` is 1440 px wide and `phone/` is 390 px wide. Tall pages are cut into parts, top to bottom.
2. **`*.dc.html`** holds exact sizes, colours, copy and interactions.
3. **`art/`** holds the portraits as SVG.

Animated parts are shown at rest, in their finished positions. See `docs/12-motion.md` for how they move.

The `.dc.html` files use a preview format and do not run when opened in a browser. Read them, and rebuild the screens with our own components. `support.js` belongs to that preview format and is not needed.

## Screens

| Route | Source | `screenshots/desktop/` | `screenshots/phone/` |
|---|---|---|---|
| `/` | `Main.dc.html` | Main-1.png to Main-5.png | Main-1.png to Main-6.png |
| `/courses` | `Courses.dc.html` | Courses-1.png to Courses-2.png | Courses-1.png to Courses-3.png |
| `/pricing` | `Pricing.dc.html` | Pricing-1.png to Pricing-2.png | Pricing-1.png to Pricing-2.png |
| `/about` | `About.dc.html` | About-1.png to About-2.png | About-1.png to About-2.png |
| `/courses/lead-generation` | `CourseLead.dc.html` | CourseLead-1.png to CourseLead-3.png | CourseLead-1.png to CourseLead-3.png |
| `/courses/executive-assistance` | `CourseEA.dc.html` | CourseEA-1.png to CourseEA-3.png | CourseEA-1.png to CourseEA-3.png |
| `/courses/crm-management` | `CourseCRM.dc.html` | CourseCRM-1.png to CourseCRM-3.png | CourseCRM-1.png to CourseCRM-3.png |
| `/courses/project-management` | `Course.dc.html` | Course-1.png to Course-3.png | Course-1.png to Course-4.png |
| `/courses/customer-relationship` | `CourseCustomer.dc.html` | CourseCustomer-1.png to CourseCustomer-3.png | CourseCustomer-1.png to CourseCustomer-3.png |
| `/courses/prompt-engineering` | `CoursePrompt.dc.html` | CoursePrompt-1.png to CoursePrompt-3.png | CoursePrompt-1.png to CoursePrompt-3.png |
| `/contact` | `Contact.dc.html` | Contact.png | Contact.png |
| `/verify and /verify/[code]` | `Verify.dc.html` | Verify.png | Verify.png |
| `/sign-in and /sign-up` | `SignIn.dc.html` | SignIn.png | SignIn.png |
| `/learn` | `StudentHome.dc.html` | StudentHome.png | StudentHome-1.png to StudentHome-2.png |
| `/learn/[courseSlug]/[lessonId]` | `Lesson.dc.html` | Lesson.png | Lesson.png |
| `/learn/[courseSlug]/assessment/[assessmentId]` | `Quiz.dc.html` | Quiz.png | Quiz.png |
| `/learn/live` | `LiveSessions.dc.html` | LiveSessions.png | LiveSessions.png |
| `/learn/results` | `Results.dc.html` | Results.png | Results.png |
| `/learn/payments` | `Payments.dc.html` | Payments.png | Payments.png |
| `/admin` | `AdminHome.dc.html` | AdminHome.png | AdminHome-1.png to AdminHome-2.png |
| `/admin/courses` | `AdminCourses.dc.html` | AdminCourses.png | AdminCourses.png |
| `/admin/courses/[id]` | `AdminBuilder.dc.html` | AdminBuilder.png | AdminBuilder-1.png to AdminBuilder-2.png |
| `/admin/grading` | `AdminGrading.dc.html` | AdminGrading.png | AdminGrading-1.png to AdminGrading-2.png |
| `/admin/students` | `AdminStudents.dc.html` | AdminStudents.png | AdminStudents.png |
| `/admin/plans` | `AdminPlans.dc.html` | AdminPlans.png | AdminPlans-1.png to AdminPlans-2.png |
| `/admin/live` | `AdminLive.dc.html` | AdminLive.png | AdminLive.png |
| `/admin/website` | `AdminSite.dc.html` | AdminSite.png | AdminSite.png |

Screens marked "not drawn" in `docs/11-screens.md` have no file here. Build them from the same components.

## Pictures

In the source files, pictures have addresses like `/_blob/...`. Those work only in the design tool. Use these files instead:

| Address in the source | Use |
|---|---|
| `/_blob/8d8077fe882492297f2282fd55826d5b` | `art/lead.svg` |
| `/_blob/82909f1d08282df1624afe3265f18842` | `art/ea.svg` |
| `/_blob/83a20397493ba871d5307578e690b331` | `art/crm.svg` |
| `/_blob/abd1374adacf5377667a281d865fca2f` | `art/pm.svg` |
| `/_blob/8f7dd60ee31108dc0a5d98aac28e1d24` | `art/cust.svg` |
| `/_blob/ca97686ae36dfed788e65a8cd340eefc` | `art/prompt.svg` |
| `/_blob/0103c78e882da49accb8793fcca7f0ec` | `art/tutor.svg` |
| `/_blob/dbf5a8afb53f6dcd3eddd5740cb7f448` | The `gsap` package |
| `/_blob/7e936d6b576e7485b7b623c828e10980` | ScrollTrigger, from `gsap/ScrollTrigger` |

Turn the words "Thank you" in `art/cust.svg` into outlines, or keep that file inline in the page. An SVG loaded as an image cannot use the page's font. The logo, the work samples and the small drawings are inline SVG in the source files.
