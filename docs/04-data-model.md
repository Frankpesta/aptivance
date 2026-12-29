# Data model

This is the full `convex/schema.ts`. Convex adds `_id` and `_creationTime` to every document. Times are milliseconds since 1970 in UTC. Money is an integer in minor units.

```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const role = v.union(v.literal("admin"), v.literal("student"));
export const currency = v.union(v.literal("NGN"), v.literal("USD"));
export const publishState = v.union(v.literal("draft"), v.literal("published"));

export const portrait = v.union(
  v.literal("lead"),
  v.literal("ea"),
  v.literal("crm"),
  v.literal("pm"),
  v.literal("cust"),
  v.literal("prompt"),
);

export const question = v.object({
  id: v.string(),
  type: v.union(v.literal("single"), v.literal("multiple"), v.literal("boolean")),
  prompt: v.string(),
  options: v.array(v.object({ id: v.string(), text: v.string() })),
  correctOptionIds: v.array(v.string()),
  explanation: v.optional(v.string()),
  points: v.number(),
});

export const fileRef = v.object({
  key: v.string(), // R2 key. Never sent to the browser
  name: v.string(),
  size: v.number(),
  contentType: v.string(),
});

export default defineSchema({
  // ---------- People ----------
  users: defineTable({
    email: v.string(), // trimmed and lower-cased
    name: v.string(), // printed on certificates
    searchText: v.string(), // name and email, kept in step whenever either changes
    role,
    isOwner: v.boolean(), // may add and remove admins
    emailVerifiedAt: v.optional(v.number()),
    status: v.union(v.literal("active"), v.literal("suspended")),
    phone: v.optional(v.string()),
    country: v.optional(v.string()),
    emailNewContent: v.optional(v.boolean()), // false after unsubscribing
    emailBouncedAt: v.optional(v.number()),
    lastSeenAt: v.optional(v.number()),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"])
    .searchIndex("search_people", { searchField: "searchText", filterFields: ["role"] }),

  passwords: defineTable({
    userId: v.id("users"),
    hash: v.string(), // scrypt$N$r$p$salt$hash
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  sessions: defineTable({
    userId: v.id("users"),
    tokenHash: v.string(),
    previousTokenHash: v.optional(v.string()),
    rotatedAt: v.number(),
    expiresAt: v.number(),
    revokedAt: v.optional(v.number()),
    userAgent: v.optional(v.string()),
  })
    .index("by_token", ["tokenHash"])
    .index("by_previous_token", ["previousTokenHash"])
    .index("by_user", ["userId"])
    .index("by_expiry", ["expiresAt"]),

  authTokens: defineTable({
    userId: v.id("users"),
    kind: v.union(v.literal("verify_email"), v.literal("reset_password"), v.literal("admin_invite")),
    tokenHash: v.string(),
    expiresAt: v.number(),
    usedAt: v.optional(v.number()),
  })
    .index("by_token", ["tokenHash"])
    .index("by_user_kind", ["userId", "kind"])
    .index("by_expiry", ["expiresAt"]),

  // ---------- Catalogue ----------
  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  courses: defineTable({
    title: v.string(),
    slug: v.string(),
    summary: v.string(),
    promise: v.string(), // "Run a project from first idea to finished job"
    outcomes: v.array(v.string()), // finishes the sentence "By the end, you can..."
    skills: v.array(v.string()), // four short lines for "What do you want to be good at?" on the home page
    finishWith: v.string(), // "A full project plan, built on a real brief"
    workSummary: v.string(), // "You make this": the paragraph about the final project
    closingLine: v.string(), // last heading on the course page
    goodFor: v.array(v.string()), // kinds of people: "Team leads", "founders"
    forYouIf: v.array(v.string()), // "This is for you if" on the course page
    notFor: v.array(v.string()),
    relatedCourseIds: v.array(v.id("courses")), // "Goes well with", up to three
    categoryId: v.id("categories"),
    portrait: v.optional(portrait), // absent until a drawing exists. Then the field colour is shown
    coverKey: v.optional(v.string()),
    state: publishState,
    firstPublishedAt: v.optional(v.number()),
    order: v.number(),
    // Kept in step by catalogue mutations, so the catalogue is one read for each course
    moduleCount: v.number(),
    searchText: v.string(), // promise, title, summary, outcomes and field name
  })
    .index("by_slug", ["slug"])
    .index("by_state_order", ["state", "order"])
    .index("by_category_state", ["categoryId", "state"])
    .searchIndex("search", { searchField: "searchText", filterFields: ["state", "categoryId"] }),

  modules: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    benefit: v.string(), // shown on the course page: "Defend your budget in any meeting"
    summary: v.optional(v.string()),
    order: v.number(),
    state: publishState,
  }).index("by_course_order", ["courseId", "order"]),

  lessons: defineTable({
    courseId: v.id("courses"),
    moduleId: v.id("modules"),
    title: v.string(),
    order: v.number(),
    state: publishState,
    content: v.union(
      v.object({
        kind: v.literal("video"),
        videoId: v.id("videos"),
        body: v.optional(v.string()),
      }),
      v.object({ kind: v.literal("text"), body: v.string() }), // Markdown
      v.object({
        kind: v.literal("file"),
        materialId: v.id("materials"),
        body: v.optional(v.string()),
      }),
    ),
    durationSeconds: v.optional(v.number()),
  })
    .index("by_module_order", ["moduleId", "order"])
    .index("by_course", ["courseId"]),

  videos: defineTable({
    providerId: v.string(),
    status: v.union(v.literal("uploading"), v.literal("processing"), v.literal("ready"), v.literal("failed")),
    durationSeconds: v.optional(v.number()),
    captions: v.boolean(),
    detachedAt: v.optional(v.number()), // set when no lesson uses it. Clean-up reads this
  })
    .index("by_provider", ["providerId"])
    .index("by_detached", ["detachedAt"]),

  uploads: defineTable({
    // One row for each file upload we allowed. Clean-up deletes those never attached
    key: v.string(),
    userId: v.id("users"),
    purpose: v.union(v.literal("material"), v.literal("submission"), v.literal("cover"), v.literal("site")),
    attachedAt: v.optional(v.number()),
  })
    .index("by_key", ["key"])
    .index("by_attached", ["attachedAt"]),

  materials: defineTable({
    courseId: v.id("courses"),
    moduleId: v.id("modules"),
    lessonId: v.optional(v.id("lessons")),
    file: fileRef,
    downloadable: v.boolean(), // false unless the admin turns it on
    order: v.number(),
  })
    .index("by_module", ["moduleId", "order"])
    .index("by_lesson", ["lessonId"])
    .index("by_course", ["courseId"]),

  // ---------- Assessment ----------
  assessments: defineTable({
    courseId: v.id("courses"),
    moduleId: v.id("modules"), // at most one for each module
    kind: v.union(v.literal("quiz"), v.literal("assignment")),
    title: v.string(),
    instructions: v.optional(v.string()),
    passMark: v.number(), // 0 to 100
    questions: v.array(question), // empty for an assignment
    cooldownMinutes: v.number(), // 0 means none
    version: v.number(),
  })
    .index("by_module", ["moduleId"])
    .index("by_course", ["courseId"]),

  quizAttempts: defineTable({
    userId: v.id("users"),
    enrollmentId: v.id("enrollments"),
    assessmentId: v.id("assessments"),
    moduleId: v.id("modules"),
    number: v.number(),
    status: v.union(v.literal("open"), v.literal("submitted")),
    snapshot: v.object({ version: v.number(), passMark: v.number(), questions: v.array(question) }),
    answers: v.array(v.object({ questionId: v.string(), optionIds: v.array(v.string()) })),
    score: v.optional(v.number()),
    passed: v.optional(v.boolean()),
    submittedAt: v.optional(v.number()),
  })
    .index("by_enrollment_assessment", ["enrollmentId", "assessmentId", "number"])
    .index("by_assessment", ["assessmentId"]),

  submissions: defineTable({
    userId: v.id("users"),
    enrollmentId: v.id("enrollments"),
    assessmentId: v.id("assessments"),
    moduleId: v.id("modules"),
    courseId: v.id("courses"),
    number: v.number(),
    text: v.optional(v.string()),
    files: v.array(fileRef),
    status: v.union(v.literal("submitted"), v.literal("graded")),
    passMark: v.number(), // copied when submitted
    score: v.optional(v.number()),
    passed: v.optional(v.boolean()),
    feedback: v.optional(v.string()),
    gradedBy: v.optional(v.id("users")),
    gradedAt: v.optional(v.number()),
  })
    .index("by_status", ["status"]) // oldest first by _creationTime
    .index("by_enrollment_assessment", ["enrollmentId", "assessmentId", "number"]),

  // ---------- Access and progress ----------
  plans: defineTable({
    name: v.string(),
    description: v.string(),
    features: v.array(v.string()),
    scope: v.union(v.literal("single_course"), v.literal("bundle"), v.literal("all_courses")),
    courseIds: v.array(v.id("courses")), // used when scope is "bundle"
    priceNgn: v.number(), // kobo
    priceUsd: v.optional(v.number()), // cents
    liveSessions: v.boolean(),
    liveSessionCredits: v.number(),
    downloads: v.boolean(),
    certificate: v.boolean(),
    accessDays: v.optional(v.number()), // absent means no end date
    state: publishState,
    order: v.number(),
  }).index("by_state_order", ["state", "order"]),

  coursePrices: defineTable({
    // Optional. Overrides a plan's price for one course
    courseId: v.id("courses"),
    planId: v.id("plans"),
    priceNgn: v.number(),
    priceUsd: v.optional(v.number()),
  }).index("by_course_plan", ["courseId", "planId"]),

  payments: defineTable({
    userId: v.id("users"),
    reference: v.string(), // ours, sent to Paystack
    kind: v.union(v.literal("enrol"), v.literal("upgrade"), v.literal("manual")),
    planId: v.id("plans"),
    courseId: v.optional(v.id("courses")),
    amount: v.number(), // through Paystack. 0 for a manual payment
    offlineAmount: v.optional(v.number()), // paid outside Paystack. Counts towards upgrades, not revenue
    currency,
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("abandoned"),
      v.literal("refunded"),
      v.literal("review"), // amount or currency did not match
    ),
    planSnapshot: v.object({
      name: v.string(),
      liveSessions: v.boolean(),
      liveSessionCredits: v.number(),
      downloads: v.boolean(),
      certificate: v.boolean(),
      accessDays: v.optional(v.number()),
    }),
    channel: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    refundedAt: v.optional(v.number()),
    failureReason: v.optional(v.string()),
  })
    .index("by_reference", ["reference"])
    .index("by_user", ["userId"])
    .index("by_status_paid_at", ["status", "paidAt"])
    .index("by_paid_at", ["paidAt"])
    .index("by_refunded_at", ["refundedAt"])
    .index("by_status", ["status"]),

  webhookEvents: defineTable({
    provider: v.union(v.literal("paystack"), v.literal("stream")),
    dedupeKey: v.string(),
    type: v.string(),
    status: v.union(v.literal("received"), v.literal("done"), v.literal("failed")),
    error: v.optional(v.string()),
  }).index("by_dedupe", ["dedupeKey"]),

  enrollments: defineTable({
    userId: v.id("users"),
    courseId: v.id("courses"),
    planId: v.id("plans"),
    paymentId: v.id("payments"), // latest payment that granted or upgraded it
    status: v.union(v.literal("active"), v.literal("completed"), v.literal("revoked"), v.literal("expired")),
    liveSessions: v.boolean(),
    liveCreditsTotal: v.number(),
    liveCreditsUsed: v.number(),
    downloads: v.boolean(),
    certificate: v.boolean(),
    expiresAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    lastLessonId: v.optional(v.id("lessons")),
    lastActiveAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_course", ["userId", "courseId"])
    .index("by_course", ["courseId"])
    .index("by_plan", ["planId"])
    .index("by_payment", ["paymentId"])
    .index("by_expiry", ["expiresAt"]),

  lessonProgress: defineTable({
    enrollmentId: v.id("enrollments"),
    lessonId: v.id("lessons"),
    moduleId: v.id("modules"),
    completedAt: v.optional(v.number()),
    positionSeconds: v.optional(v.number()),
  })
    .index("by_enrollment_lesson", ["enrollmentId", "lessonId"])
    .index("by_enrollment_module", ["enrollmentId", "moduleId"]),

  modulePasses: defineTable({
    // One row for each module a student has passed. The only source of truth for unlocking
    enrollmentId: v.id("enrollments"),
    moduleId: v.id("modules"),
    bestScore: v.optional(v.number()),
    via: v.union(v.literal("quiz"), v.literal("assignment"), v.literal("lessons")),
    passedAt: v.number(),
  }).index("by_enrollment_module", ["enrollmentId", "moduleId"]),

  certificates: defineTable({
    code: v.string(), // APT-XXXX-XXXX
    userId: v.id("users"),
    courseId: v.id("courses"),
    enrollmentId: v.id("enrollments"),
    studentName: v.string(),
    courseTitle: v.string(),
    issuedAt: v.number(),
    pdfKey: v.optional(v.string()), // set when the PDF is ready
    revokedAt: v.optional(v.number()),
    revokedReason: v.optional(v.string()),
  })
    .index("by_code", ["code"])
    .index("by_enrollment", ["enrollmentId"])
    .index("by_user", ["userId"]),

  // ---------- Live sessions ----------
  liveSlots: defineTable({
    hostId: v.id("users"),
    startsAt: v.number(),
    endsAt: v.number(),
    status: v.union(v.literal("open"), v.literal("booked"), v.literal("cancelled")),
  })
    .index("by_start", ["startsAt"])
    .index("by_status_start", ["status", "startsAt"]),

  liveBookings: defineTable({
    slotId: v.id("liveSlots"),
    userId: v.id("users"),
    enrollmentId: v.id("enrollments"),
    startsAt: v.number(), // copied from the slot for reminders
    topic: v.optional(v.string()),
    meetingUrl: v.optional(v.string()),
    status: v.union(v.literal("booked"), v.literal("cancelled"), v.literal("done"), v.literal("no_show")),
    cancelledBy: v.optional(role),
  })
    .index("by_slot", ["slotId"])
    .index("by_user_start", ["userId", "startsAt"])
    .index("by_status_start", ["status", "startsAt"]),

  // ---------- Website, messages, numbers ----------
  siteContent: defineTable({
    key: v.string(), // "home.people", "home.monday", "about.body", "contact.details"
    draft: v.any(), // checked against a zod schema for its key
    published: v.optional(v.any()),
    publishedAt: v.optional(v.number()),
    updatedBy: v.id("users"),
  }).index("by_key", ["key"]),

  testimonials: defineTable({
    quote: v.string(),
    name: v.string(),
    context: v.string(),
    consentConfirmed: v.boolean(), // admin confirms the student agreed
    state: publishState,
    order: v.number(),
  }).index("by_state_order", ["state", "order"]),

  faqs: defineTable({
    question: v.string(),
    answer: v.string(),
    state: publishState,
    order: v.number(),
  }).index("by_state_order", ["state", "order"]),

  contactMessages: defineTable({
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    message: v.string(),
    status: v.union(v.literal("new"), v.literal("handled")),
  }).index("by_status", ["status"]),

  notifications: defineTable({
    userId: v.id("users"),
    kind: v.string(),
    title: v.string(),
    body: v.string(),
    href: v.optional(v.string()),
    readAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  settings: defineTable({
    key: v.literal("global"),
    usdEnabled: v.boolean(),
    supportEmail: v.string(),
    timezone: v.string(), // "Africa/Lagos"
    visitSalt: v.optional(v.string()), // replaced at midnight, see 14-analytics-seo.md
  }).index("by_key", ["key"]),

  pageViews: defineTable({
    day: v.string(), // YYYY-MM-DD in Africa/Lagos
    path: v.string(),
    visitorHash: v.string(), // changes daily, cannot be reversed
    referrerHost: v.optional(v.string()),
  })
    .index("by_day", ["day"])
    .index("by_day_visitor", ["day", "visitorHash"]),

  dailyStats: defineTable({
    day: v.string(),
    views: v.number(),
    visitors: v.number(),
    enrollments: v.number(),
    revenueNgn: v.number(), // paid that day, before refunds
    revenueUsd: v.number(),
    refundsNgn: v.number(), // refunded that day, whenever it was paid
    refundsUsd: v.number(),
    completions: v.number(),
  }).index("by_day", ["day"]),

  dailyCourseStats: defineTable({
    // The same for one course, so the overview can filter without reading payments
    day: v.string(),
    courseId: v.id("courses"),
    enrollments: v.number(),
    revenueNgn: v.number(),
    revenueUsd: v.number(),
    refundsNgn: v.number(),
    refundsUsd: v.number(),
    completions: v.number(),
  }).index("by_course_day", ["courseId", "day"]),

  auditLog: defineTable({
    actorId: v.id("users"),
    action: v.string(), // "grade.release", "course.publish"
    targetTable: v.string(),
    targetId: v.string(),
    detail: v.optional(v.string()),
  })
    .index("by_actor", ["actorId"])
    .index("by_target", ["targetTable", "targetId"]),

  // ---------- Development ----------
  /** Emails that were not sent, because this is not production. Always empty in production. */
  devOutbox: defineTable({
    to: v.string(),
    subject: v.string(),
    text: v.string(),
    key: v.string(),
  })
    .index("by_to", ["to"])
    .index("by_key", ["key"]),
});
```

## Rules the schema cannot express

Convex has no unique constraint. Enforce each of these inside the mutation, reading through the index before writing. Mutations are transactions, so two at once cannot both succeed.

| Rule | Where |
|---|---|
| One user for each email | `auth.createUser` |
| One course for each slug, one category for each slug | catalogue mutations |
| One assessment for each module | `assessments.save` |
| One live enrolment for each student and course | `payments.fulfil` |
| One `modulePasses` row for each enrolment and module | `learning.recordPass` |
| One certificate for each enrolment | `certificates.issue` |
| One active booking for each slot | `live.book` |
| One webhook event for each `dedupeKey` | `payments.receiveEvent` |

## Deleting

| Thing | Rule |
|---|---|
| Category | Refused while it has courses. The admin moves them first |
| Course | Can be deleted only if nobody ever enrolled. Otherwise unpublish |
| Module, lesson | Can be deleted only if no student has progress in it. Otherwise set to draft |
| Plan | Unpublish. Past payments keep their snapshot |
| Student account | Suspend. For a deletion request, remove the name, email and phone, keep payment records, and ask Franklin what the law requires |

## Growth

`courses`, `modules`, `plans` and `categories` stay small and can be read whole. `lessonProgress`, `quizAttempts`, `payments`, `notifications` and `pageViews` grow without limit. Always read those through an index and paginate.
