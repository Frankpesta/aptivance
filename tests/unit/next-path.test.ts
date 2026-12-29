import { describe, expect, it } from "vitest";
import { isAllowedOrigin } from "@/lib/allowed-origin";
import { landingPath, safeNextPath, withNext } from "@/lib/next-path";

describe("safeNextPath", () => {
  it("keeps addresses on this site", () => {
    expect(safeNextPath("/learn")).toBe("/learn");
    expect(safeNextPath("/checkout/crm?plan=live")).toBe("/checkout/crm?plan=live");
  });

  it.each([
    "//evil.example",
    "/\\evil.example",
    "https://evil.example",
    "javascript:alert(1)",
    "/\t/evil.example",
    "learn",
    "",
    undefined,
    ["/learn"],
  ])("refuses %j", (next) => expect(safeNextPath(next)).toBeNull());
});

it("sends each person to a page they may open", () => {
  expect(landingPath("student", null)).toBe("/learn");
  expect(landingPath("student", "/admin/team")).toBe("/learn");
  expect(landingPath("student", "/admin?x=1")).toBe("/learn");
  expect(landingPath("student", "/checkout/crm")).toBe("/checkout/crm");
  expect(landingPath("admin", null)).toBe("/admin");
  expect(landingPath("admin", "/learn")).toBe("/learn");
  expect(withNext("/sign-up", "/learn?a=1")).toBe("/sign-up?next=%2Flearn%3Fa%3D1");
});

it("accepts our own address, and a preview's address only on a preview", () => {
  const env = { NEXT_PUBLIC_SITE_URL: "https://aptivance.example/", VERCEL_URL: "x.vercel.app" };
  expect(isAllowedOrigin("https://aptivance.example", env)).toBe(true);
  expect(isAllowedOrigin("https://x.vercel.app", env)).toBe(false);
  expect(isAllowedOrigin("https://x.vercel.app", { ...env, VERCEL_ENV: "preview" })).toBe(true);
  expect(isAllowedOrigin(null, env)).toBe(false);
  expect(isAllowedOrigin("undefined", {})).toBe(false);
});
