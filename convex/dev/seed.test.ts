import { convexTest } from "convex-test";
import { afterEach, expect, it, vi } from "vitest";
import { internal } from "../_generated/api";
import schema from "../schema";
import { modules } from "../test.setup";

afterEach(() => vi.unstubAllEnvs());

it("fills an empty deployment, and changes nothing the second time", async () => {
  const t = convexTest(schema, modules);
  await t.mutation(internal.dev.seed.run, {});
  await t.mutation(internal.dev.seed.run, {});
  await t.run(async (ctx) => {
    const courses = await ctx.db.query("courses").collect();
    expect(courses).toHaveLength(6);
    for (const course of courses) {
      expect(course.relatedCourseIds).toHaveLength(3);
      const own = await ctx.db
        .query("modules")
        .withIndex("by_course_order", (q) => q.eq("courseId", course._id))
        .collect();
      expect(own).toHaveLength(course.moduleCount);
    }
    const enrolments = await ctx.db.query("enrollments").collect();
    expect(enrolments.filter((e) => e.status === "completed")).toHaveLength(2);
  });
});

it("refuses to run in production", async () => {
  vi.stubEnv("EMAIL_TEST_MODE", "false");
  const t = convexTest(schema, modules);
  await expect(t.mutation(internal.dev.seed.run, {})).rejects.toThrow("Refused");
  await t.run(async (ctx) => {
    expect(await ctx.db.query("users").first()).toBeNull();
  });
});
