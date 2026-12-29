# Backend functions

Q is a query, M a mutation, A an action. "Internal" means `internalQuery`, `internalMutation` or `internalAction`, which a browser cannot call.

Who may call: **anyone**, **student** (signed in), **enrolled** (live access to that course), **admin**, **owner**, **server** (needs `AUTH_SERVER_SECRET`).

## auth

| Function | Type | Who | Notes |
|---|---|---|---|
| `auth/node.signUp`, `signIn`, `refresh`, `resetPassword`, `acceptInvite` | A | server | See `05-auth.md` |
| `auth/node.requestReset`, `signOut` | A | server | |
| `auth/node.changePassword` | A | student | Needs the current password |
| `auth/account.me` | Q | anyone | Null when signed out. Never returns another person |
| `auth/account.updateProfile` | M | student | Name, phone, country |
| `auth/account.resendVerification` | M | student | Rate limited |
| `auth/account.confirmEmail` | M | anyone | Takes the token |
| `auth/account.signOutOthers` | M | student | Ends every session except this one |

## catalogue

| Function | Type | Who | Notes |
|---|---|---|---|
| `catalogue/public.listCategories` | Q | anyone | Only those with a published course |
| `catalogue/public.listCourses` | Q | anyone | Published. Optional category and search |
| `catalogue/public.getCourse` | Q | anyone | By slug. Module and lesson titles, never content |
| `catalogue/admin.*Category` | M | admin | `create`, `rename`, `reorder`, `remove`. `remove` throws `CATEGORY_IN_USE` with the course titles |
| `catalogue/admin.listCourses`, `getCourseForEdit` | Q | admin | Includes drafts |
| `catalogue/admin.createCourse`, `updateCourse`, `reorderCourses`, `deleteCourse` | M | admin | |
| `catalogue/admin.setCourseState` | M | admin | Publishing runs the checks below |
| `catalogue/admin.*Module`, `*Lesson` | M | admin | `create`, `update`, `reorder`, `setState`, `remove` |
| `catalogue/admin.saveMaterial`, `setDownloadable`, `removeMaterial` | M | admin | |
| `catalogue/admin.requestVideoUpload`, `requestFileUpload` | A | admin | Returns a one-time upload address |

**Publishing a course** needs: a title, a promise, a summary, at least three outcomes, what students finish with, a field, a benefit for each module, at least one published module, at least one published lesson in each, every video ready, and every quiz with at least one valid question. Return all problems at once, each with a link to its fix.

**Reordering** takes the full ordered list of IDs and refuses it if the set does not match the database. That stops two admins from overwriting each other without knowing.

**Renaming a slug** after publishing is refused. Links to courses must keep working.

## learning

| Function | Type | Who | Notes |
|---|---|---|---|
| `learning/student.home` | Q | student | Everything the dashboard home needs, in one query |
| `learning/student.courseOutline` | Q | enrolled | Modules with their state |
| `learning/student.getLesson` | Q | enrolled | Throws `MODULE_LOCKED` if the module is not open |
| `learning/student.saveWatchPosition` | M | enrolled | At most once every 15 seconds and on pause |
| `learning/student.setLessonDone` | M | enrolled | May open the next module |
| `learning/student.playbackToken` | A | enrolled | Signed, 2 hours |
| `learning/student.materialUrl` | A | enrolled | Signed, 5 minutes. A download needs `downloadable` and the plan's `downloads` |

## assessments

| Function | Type | Who | Notes |
|---|---|---|---|
| `assessments/student.get` | Q | enrolled | No correct answers, no explanations |
| `assessments/student.startAttempt` | M | enrolled | Returns the open attempt if one exists |
| `assessments/student.saveAnswer` | M | enrolled | Saves as they go, so a lost connection loses nothing |
| `assessments/student.submitAttempt` | M | enrolled | Marks it, and opens the next module on a pass |
| `assessments/student.requestAssignmentUpload` | A | enrolled | |
| `assessments/student.submitAssignment` | M | enrolled | Refused while one is waiting for a grade |
| `assessments/admin.save` | M | admin | Adds 1 to `version` |
| `assessments/admin.queue` | Q | admin | Waiting submissions, oldest first, paginated |
| `assessments/admin.getSubmission` | Q | admin | With the student's earlier tries |
| `assessments/admin.release` | M | admin | Score and feedback |

## payments

| Function | Type | Who | Notes |
|---|---|---|---|
| `payments/public.listPlans` | Q | anyone | Published. Dollar prices only when `usdEnabled` |
| `payments/checkout.start` | A | student | Returns Paystack's `authorization_url` |
| `payments/checkout.startUpgrade` | A | enrolled | Charges the difference |
| `payments/checkout.status` | Q | student | Own payment, by reference. The return page watches it |
| `payments/checkout.confirm` | A | student | Asks Paystack again. For when the webhook is slow |
| `payments/student.history` | Q | student | |
| `payments/admin.list` | Q | admin | Filter by status, paginated |
| `payments/admin.savePlan`, `setPlanState`, `setCoursePrice` | M | admin | |
| `payments/internal.fulfil`, `markFailed`, `applyRefund`, `receiveEvent` | M | internal | |

## live

| Function | Type | Who | Notes |
|---|---|---|---|
| `live/student.overview` | Q | student | Credits left, upcoming, past. Open times only if eligible |
| `live/student.book` | M | enrolled | Checks plan, credits, slot, and at least 12 hours' notice |
| `live/student.cancel` | M | student | Own booking. Credit returns if at least 12 hours before |
| `live/student.move` | M | student | "Change time". Own booking, to another open time, at least 12 hours before. One transaction, so the old time is never lost to a failed move |
| `live/student.join` | M | student | Own booking. Returns the meeting link from 10 minutes before the start until the end, by the server's clock |
| `live/admin.openSlots` | M | admin | One or a weekly pattern. Refuses overlaps |
| `live/admin.week` | Q | admin | |
| `live/admin.setMeetingUrl`, `move`, `cancel`, `markDone` | M | admin | Admin cancelling always returns the credit |

`meetingUrl` must be `https`. No query ever returns it to a student, only whether one has been added. A live query does not run again just because time has passed, so `live/student.join` checks the time when the button is pressed.

## certificates

| Function | Type | Who | Notes |
|---|---|---|---|
| `certificates/public.verify` | Q | server | Called by the Next.js page, which limits requests by IP |
| `certificates/student.list` | Q | student | |
| `certificates/student.downloadUrl` | A | student | Own only |
| `certificates/admin.revoke`, `reissue` | M | admin | Needs a reason |
| `certificates/internal.issue` | M | internal | |
| `certificates/render.pdf` | A | internal | `"use node"` |

## content, analytics, admin

| Function | Type | Who | Notes |
|---|---|---|---|
| `content/public.site` | Q | anyone | Published content only |
| `content/public.sendMessage` | M | server | Contact form |
| `content/admin.saveDraft`, `publish` | M | admin | |
| `content/admin.*Testimonial`, `*Faq` | M | admin | Publishing a testimonial needs `consentConfirmed` |
| `analytics/collect.view` | M | server | |
| `analytics/admin.overview` | Q | admin | Range and optional course |
| `admin/students.search`, `get` | Q | admin | |
| `admin/students.setStatus`, `grantAccess`, `revokeAccess` | M | admin | Needs a reason. Written to the audit log |
| `admin/team.list` | Q | owner | Admins, and invitations waiting |
| `admin/team.invite`, `remove` | M | owner | Inviting again sends a fresh link |
| `admin/settings.get` | Q | owner | |
| `admin/settings.update` | M | owner | US dollar prices and support email |

`grantAccess` covers a student who paid by bank transfer outside Paystack. It creates an enrolment and a payment of kind `manual` with amount 0, so revenue is not overstated. What the student paid goes in `offlineAmount`, so a later upgrade charges the right difference.

## Error codes

`UNAUTHENTICATED`, `FORBIDDEN`, `NO_ACCESS`, `NOT_FOUND`, `INVALID_INPUT`, `RATE_LIMITED`, `CATEGORY_IN_USE`, `COURSE_NOT_READY`, `MODULE_LOCKED`, `ATTEMPT_CLOSED`, `COOLDOWN`, `ALREADY_SUBMITTED`, `ALREADY_ENROLLED`, `PRICE_CHANGED`, `PAYSTACK_UNAVAILABLE`, `SLOT_TAKEN`, `NO_CREDITS`, `TOO_LATE`.

Each carries a `message` written for the person reading it: what happened, then what to do.

## Scheduled jobs

| Job | When | Does |
|---|---|---|
| `live.remind` | Every 5 minutes | Emails for sessions 24 hours and 1 hour away |
| `payments.reconcile` | Every 15 minutes | Asks Paystack about payments pending for over 15 minutes. After 24 hours marks them abandoned |
| `analytics.rollup` | 00:20 Lagos (23:20 UTC) | Fills `dailyStats` for yesterday |
| `analytics.rotateSalt` | 00:00 Lagos (23:00 UTC) | Replaces the visit-counting secret |
| `analytics.prune` | Daily | Deletes `pageViews` older than 35 days, in batches |
| `auth.cleanUp` | Daily | Deletes expired sessions and tokens |
| `access.expire` | Hourly | Marks enrolments past `expiresAt` |
| `emails.cleanUp` | Daily | Component clean-up functions |
| `media.cleanUp` | Daily | Uploads never attached after 24 hours, and videos detached for 30 days |
| `certificates.retry` | Every 30 minutes | Certificates with no PDF yet |

Nigeria does not change its clocks, so a fixed UTC time is safe.
