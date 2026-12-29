import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import { generateKeyPair, SignJWT } from "jose";
import { api } from "../../convex/_generated/api";
import {
  addPerson,
  convexRun,
  convexUrl,
  hasBackend,
  linkFromEmail,
  PASSWORD,
  testEmail,
} from "./backend";

const randomIp = () =>
  Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 250)).join(".");

// Each test looks like a different visitor, so they do not use up one another's tries
const test = base.extend({
  extraHTTPHeaders: async ({}, provide) => provide({ "x-forwarded-for": randomIp() }),
});

test.skip(!hasBackend, "Needs a dev deployment. See the README.");
test.setTimeout(60_000);

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle"); // React is ready, so a press is not lost
}

async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function signUp(page: Page, email: string) {
  await open(page, "/sign-up");
  await page.getByLabel("Full name").fill("Tunde Bakare");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
}

const title = (page: Page, name: string | RegExp) =>
  expect(page.getByRole("heading", { level: 1, name })).toBeVisible({ timeout: 20_000 });

async function checkPage(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("a new student signs up, confirms their email and signs out everywhere", async ({
  page,
  context,
}) => {
  const logs: string[] = [];
  page.on("console", (message) => logs.push(message.text()));
  const email = testEmail("signup");
  await signUp(page, email);
  await title(page, /, Tunde$/);
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible();
  await checkPage(page);

  // The session token stays in a cookie that scripts cannot read
  const cookie = (await context.cookies()).find((c) => c.name.endsWith("apt_session"));
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  const seen = await page.evaluate(() =>
    [
      document.documentElement.outerHTML,
      document.cookie,
      JSON.stringify(localStorage),
      JSON.stringify(sessionStorage),
    ].join("\n"),
  );
  expect(seen + logs.join("\n")).not.toContain(cookie!.value);

  const other = await context.newPage();
  await open(other, await linkFromEmail(email, "verify-email"));
  await checkPage(other);
  await other.getByRole("button", { name: "Confirm my email" }).click();
  await title(other, "Your email is confirmed");
  await expect(page.getByText(`We sent a link to ${email}`)).toBeHidden();

  // Signing out in one tab ends the other as soon as it is refreshed
  await other.goto("/learn/account");
  await title(other, "Account");
  if (await page.getByRole("button", { name: "Menu" }).isVisible()) {
    await page.getByRole("button", { name: "Menu" }).click();
  }
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await other.reload();
  await expect(other).toHaveURL(/\/sign-in\?next=%2Flearn%2Faccount$/);
});

test("signing up with a known email starts no session", async ({ page, context }) => {
  const { email } = await addPerson("student");
  await signUp(page, email);
  await title(page, "Check your email");
  expect(await context.cookies()).toEqual([]);
});

test("signing in goes back to where the person was, and never to another site", async ({
  page,
}) => {
  const { email } = await addPerson("student");
  await open(page, "/learn/account");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Flearn%2Faccount$/);
  await signIn(page, email, "not my password");
  await expect(page.getByRole("alert").filter({ hasText: "do not match" })).toBeVisible();
  await signIn(page, email);
  await title(page, "Account");
  await checkPage(page);

  await page.context().clearCookies();
  await open(page, "/sign-in?next=//evil.example/learn");
  await signIn(page, email);
  await title(page, /, Sam$/);
  expect(new URL(page.url()).pathname).toBe("/learn");
});

test("a forgotten password is replaced from the emailed link", async ({ page }) => {
  const { email } = await addPerson("student");
  await open(page, "/forgot-password");
  await checkPage(page);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send the link" }).click();
  await title(page, "Check your email");
  const link = await linkFromEmail(email, "reset-password");
  await open(page, link);
  await checkPage(page);
  await page.getByLabel("New password").fill("eight quiet rivers");
  await page.getByRole("button", { name: "Save password" }).click();
  await title(page, /, Sam$/);

  await page.context().clearCookies();
  await open(page, link);
  await page.getByLabel("New password").fill("nine loud drums");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("This link has expired or was already used")).toBeVisible();
});

test("the owner invites an admin, who joins, and students are kept out", async ({
  page,
  browser,
}) => {
  const [owner, student] = await Promise.all([addPerson("admin", true), addPerson("student")]);
  await open(page, "/admin/team");
  await signIn(page, owner.email);
  await title(page, "Team");
  await expect(page.getByRole("rowheader", { name: "Olivia Owner (you)" })).toBeVisible();
  await checkPage(page);
  const email = testEmail("invited");
  const form = page.locator("form").filter({ hasText: "Invite someone" });
  await form.getByLabel("Full name").fill("Amaka Obi");
  await form.getByLabel("Email").fill(email);
  await form.getByRole("button", { name: "Send invitation" }).click();
  const row = page.getByRole("row").filter({ hasText: email });
  await expect(row.getByText("Invited", { exact: true })).toBeVisible();

  const baseURL = new URL(page.url()).origin;
  const visitor = await browser.newContext({ baseURL });
  const theirs = await visitor.newPage();
  await open(theirs, await linkFromEmail(email, "accept-invite"));
  await theirs.getByLabel("New password").fill("eight quiet rivers");
  await theirs.getByRole("button", { name: "Join the team" }).click();
  await title(theirs, "How Aptivance is doing");
  await theirs.goto("/admin/team");
  await expect(theirs.getByText("Only the owner can change the team.")).toBeVisible();

  await expect(row.getByText("Admin", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Remove Amaka Obi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await expect(row).toBeHidden();
  await expect(theirs).toHaveURL(/\/sign-in/);
  await visitor.close();

  const other = await browser.newContext({
    baseURL,
    extraHTTPHeaders: { "x-forwarded-for": randomIp() },
  });
  const studentPage = await other.newPage();
  await open(studentPage, "/sign-in?next=/admin");
  await signIn(studentPage, student.email);
  await title(studentPage, /, Sam$/);
  await studentPage.goto("/admin/team");
  await expect(studentPage.getByText("This page is for Aptivance staff.")).toBeVisible({
    timeout: 20_000,
  });
  await other.close();
});

test("the sign-in handlers refuse other sites and invented roles", async ({ request, baseURL }) => {
  const body = { name: "Sly Person", email: testEmail("role"), password: PASSWORD, role: "admin" };
  for (const origin of ["https://evil.example", "null", `${baseURL}.evil.example`]) {
    const res = await request.post("/api/auth/sign-up", { data: body, headers: { origin } });
    expect(res.status()).toBe(403);
  }
  expect((await request.post("/api/auth/sign-up", { data: body })).status()).toBe(403);
  const res = await request.post("/api/auth/sign-up", {
    data: body,
    headers: { origin: baseURL! },
  });
  expect(await res.json()).toEqual({ status: "signed_in", role: "student" });
  expect(res.headers()["cache-control"]).toBe("no-store");
});

test("Convex refuses a token from another key or for another service", async () => {
  test.skip(test.info().project.name === "phone", "No screen involved, so once is enough");
  const me = async (token: string) => {
    const client = new ConvexHttpClient(convexUrl, { logger: false });
    client.setAuth(token);
    return await client.query(api.auth.account.me, {});
  };
  const person = { userId: "x", sessionId: "y" };
  const good = await convexRun<string>("dev/accounts:tokenFor", {
    ...person,
    audience: "aptivance",
  });
  expect(await me(good)).toBeNull(); // Accepted. There is just nobody called x

  const elsewhere = await convexRun<string>("dev/accounts:tokenFor", {
    ...person,
    audience: "another-service",
  });
  await expect(me(elsewhere)).rejects.toThrow();

  const [header = "", payload = ""] = good.split(".");
  const read = (part: string) =>
    JSON.parse(Buffer.from(part, "base64url").toString()) as Record<string, string>;
  const { privateKey } = await generateKeyPair("ES256");
  const forged = await new SignJWT(read(payload))
    .setProtectedHeader({ alg: "ES256", typ: "JWT", kid: read(header).kid! })
    .sign(privateKey);
  await expect(me(forged)).rejects.toThrow();
});

test("sign in and sign up read properly, even without JavaScript", async ({ page, browser }) => {
  for (const path of ["/sign-in", "/sign-up"]) {
    await open(page, path);
    await checkPage(page);
  }
  const plain = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: new URL(page.url()).origin,
  });
  const still = await plain.newPage();
  await still.goto("/sign-in");
  await expect(still.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect(still.locator("form")).toHaveAttribute("method", "post");
  await plain.close();
});
