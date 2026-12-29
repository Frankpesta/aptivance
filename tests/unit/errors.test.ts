import { ConvexError } from "convex/values";
import { expect, it } from "vitest";
import { appError, readAppError } from "@/convex/lib/errors";

it("reads back what it threw", () => {
  const error = appError("NO_ACCESS", "Enrol to open this course.");
  expect(readAppError(error)).toEqual({ code: "NO_ACCESS", message: "Enrol to open this course." });
});

it("ignores errors it did not throw", () => {
  expect(readAppError(new Error("socket closed"))).toBeNull();
  expect(readAppError(new ConvexError("text only"))).toBeNull();
  expect(readAppError(new ConvexError({ code: "SOMETHING_ELSE", message: "x" }))).toBeNull();
});
