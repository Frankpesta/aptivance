import { v } from "convex/values";
import type { Id } from "../_generated/dataModel";
import { internalMutation } from "../_generated/server";
import { seedCourses, seedFields } from "./courses";
import { seedFaqs, seedPlans, seedStudents } from "./people";

const DAY = 24 * 60 * 60 * 1000;

/**
 * Fills an empty development deployment: pnpm exec convex run dev/seed:run
 * Quizzes, assignments and videos join in the phases that build them.
 */
export const run = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    if (process.env.EMAIL_TEST_MODE === "false") {
      throw new Error("Refused. EMAIL_TEST_MODE is false, which marks production.");
    }
    if (await ctx.db.query("users").first()) {
      return "This deployment already has people in it, so nothing was changed.";
    }

    const now = Date.now();
    await ctx.db.insert("settings", {
      key: "global",
      usdEnabled: false,
      supportEmail: "support@example.com",
      timezone: "Africa/Lagos",
    });
    const ownerId = await ctx.db.insert("users", {
      email: "owner@example.com",
      name: "Florence",
      searchText: "Florence owner@example.com",
      role: "admin",
      isOwner: true,
      emailVerifiedAt: now,
      status: "active",
    });

    const fieldIds = new Map<string, Id<"categories">>();
    for (const [order, field] of seedFields.entries()) {
      fieldIds.set(field.slug, await ctx.db.insert("categories", { ...field, order }));
    }

    const courseIds = new Map<string, Id<"courses">>();
    const moduleIds = new Map<string, Id<"modules">[]>();
    for (const [order, course] of seedCourses.entries()) {
      const field = seedFields.find((f) => f.slug === course.field);
      const categoryId = fieldIds.get(course.field);
      if (!field || !categoryId) throw new Error(`No field called ${course.field}`);
      const courseId = await ctx.db.insert("courses", {
        title: course.title,
        slug: course.slug,
        summary: course.summary,
        promise: course.promise,
        skills: [...course.skills],
        outcomes: [...course.outcomes],
        finishWith: course.finishWith,
        workSummary: course.workSummary,
        closingLine: course.closingLine,
        goodFor: [...course.goodFor],
        forYouIf: [...course.forYouIf],
        notFor: [...course.notFor],
        relatedCourseIds: [],
        categoryId,
        portrait: course.portrait,
        state: "published",
        firstPublishedAt: now - 90 * DAY,
        order,
        moduleCount: course.modules.length,
        searchText: [
          course.promise,
          course.title,
          course.summary,
          ...course.outcomes,
          field.name,
        ].join(" "),
      });
      courseIds.set(course.slug, courseId);

      const ids: Id<"modules">[] = [];
      for (const [moduleOrder, m] of course.modules.entries()) {
        const moduleId = await ctx.db.insert("modules", {
          ...m,
          courseId,
          order: moduleOrder,
          state: "published",
        });
        ids.push(moduleId);
        await ctx.db.insert("lessons", {
          courseId,
          moduleId,
          title: `${m.title}: sample lesson`,
          order: 0,
          state: "published",
          content: { kind: "text", body: `Sample text for development.\n\n${m.summary}` },
        });
      }
      moduleIds.set(course.slug, ids);
    }
    for (const course of seedCourses) {
      const related = course.goesWith.map((slug) => need(courseIds, slug));
      await ctx.db.patch("courses", need(courseIds, course.slug), { relatedCourseIds: related });
    }

    await ctx.db.insert("siteContent", {
      key: "home.people",
      draft: homePeople(),
      published: homePeople(),
      publishedAt: now,
      updatedBy: ownerId,
    });
    for (const [order, faq] of seedFaqs.entries()) {
      await ctx.db.insert("faqs", { ...faq, state: "published", order });
    }

    const plans = new Map<string, { id: Id<"plans">; plan: (typeof seedPlans)[number] }>();
    for (const [order, plan] of seedPlans.entries()) {
      const id = await ctx.db.insert("plans", {
        ...plan,
        scope: "single_course",
        courseIds: [],
        state: "published",
        order,
      });
      plans.set(plan.name, { id, plan });
    }

    for (const [i, student] of seedStudents.entries()) {
      const userId = await ctx.db.insert("users", {
        email: student.email,
        name: student.name,
        searchText: `${student.name} ${student.email}`,
        role: "student",
        isOwner: false,
        emailVerifiedAt: now,
        status: "active",
      });
      for (const [j, enrolment] of student.courses.entries()) {
        const courseId = need(courseIds, enrolment.course);
        const { id: planId, plan } = need(plans, enrolment.plan);
        const modules = need(moduleIds, enrolment.course);
        const paidAt = now - (30 + i + j * 10) * DAY;
        const grants = {
          liveSessions: plan.liveSessions,
          downloads: plan.downloads,
          certificate: plan.certificate,
        };
        const paymentId = await ctx.db.insert("payments", {
          userId,
          reference: `apt_seed_${i}_${j}`,
          kind: "enrol",
          planId,
          courseId,
          amount: plan.priceNgn,
          currency: "NGN",
          status: "paid",
          planSnapshot: { ...grants, name: plan.name, liveSessionCredits: plan.liveSessionCredits },
          channel: "card",
          paidAt,
        });
        const finished = enrolment.scores.length === modules.length;
        const enrollmentId = await ctx.db.insert("enrollments", {
          ...grants,
          userId,
          courseId,
          planId,
          paymentId,
          status: finished ? "completed" : "active",
          liveCreditsTotal: plan.liveSessionCredits,
          liveCreditsUsed: 0,
          completedAt: finished ? now - 2 * DAY : undefined,
          lastActiveAt: now - j * DAY,
        });
        for (const [k, bestScore] of enrolment.scores.entries()) {
          const moduleId = modules[k];
          if (!moduleId) throw new Error(`${enrolment.course} has no module ${k + 1}`);
          await ctx.db.insert("modulePasses", {
            enrollmentId,
            moduleId,
            bestScore,
            via: "quiz",
            passedAt: paidAt + (k + 1) * DAY,
          });
        }
      }
    }
    return `Added ${seedCourses.length} courses, ${seedPlans.length} plans and ${seedStudents.length} students.`;
  },
});

function homePeople() {
  return seedCourses.map((course) => ({
    courseSlug: course.slug,
    headline: course.homeHeadline,
    line: course.homeLine,
  }));
}

function need<T>(map: Map<string, T>, key: string): T {
  const value = map.get(key);
  if (value === undefined) throw new Error(`Seed data mentions "${key}", which does not exist.`);
  return value;
}
