import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/ui");
  await page.evaluate(() => document.fonts.ready);
  // React has loaded once a press changes something. Before that, clicks are lost
  const off = page.getByRole("button", { name: "The one who runs the project" });
  await expect(async () => {
    await off.click({ timeout: 1000 });
    await expect(off).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass();
});

test("has no axe problems and never scrolls sideways", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("draws the Naira sign in the brand typeface", async ({ page }) => {
  await expect(page.getByTestId("naira")).toHaveText("₦45,000");
  // The file holding U+20A6 is only fetched if the page needs it, and only used if it loads
  const loaded = await page.evaluate(() =>
    [...document.fonts].some(
      (face) =>
        face.family.includes("Familjen") &&
        face.status === "loaded" &&
        /U\+20A[0-9A-F]|U\+20A0-20/i.test(face.unicodeRange),
    ),
  );
  expect(loaded).toBe(true);
});

test("a module column explains itself from the keyboard", async ({ page }) => {
  const list = page.getByRole("list", { name: "Your eight modules" }).first();
  await list.getByRole("button", { name: /Risk/ }).focus();
  await page.keyboard.press("Enter");
  await expect(list.getByRole("button", { name: /Risk/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Passed on the second try, first score 62.").first()).toBeVisible();
});

test("a dialog closes on Escape and gives focus back", async ({ page }) => {
  const opener = page.getByRole("button", { name: "Unpublish", exact: true });
  await opener.click();
  await expect(page.getByRole("dialog", { name: "Unpublish CRM Management?" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include("dialog[open]").analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("buttons and switches are at least 44 pixels tall", async ({ page }) => {
  const small = await page
    .locator("main button, main select, main input")
    .evaluateAll((nodes) =>
      nodes
        .map((n) => ({ name: n.textContent, height: n.getBoundingClientRect().height }))
        .filter((n) => n.height > 0 && n.height < 44),
    );
  expect(small).toEqual([]);
});

test("a long course opens on the current module without moving the page", async ({ page }) => {
  // A reload would restore the old scroll position, so arrive fresh
  await page.goto("about:blank");
  await page.goto("/dev/ui");
  const list = page.getByRole("list", { name: "Your fifteen modules" });
  const current = list.getByRole("button", { name: /^Module 10/ });
  await expect
    .poll(async () => {
      const [box, column] = await Promise.all([list.boundingBox(), current.boundingBox()]);
      if (!box || !column) return false;
      return column.x >= box.x && column.x + column.width <= box.x + box.width;
    })
    .toBe(true);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
