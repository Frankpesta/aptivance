import { defineConfig } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  globalTeardown: "./tests/e2e/teardown.ts",
  webServer: {
    command: `pnpm exec next dev -p ${port}`,
    port,
    // Our sign-in handlers only answer pages from this address
    env: { NEXT_PUBLIC_SITE_URL: `http://localhost:${port}` },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
