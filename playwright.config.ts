import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke tests against the production build, served from the standalone output
 * the same way the Docker image runs it (see scripts/start-standalone.mjs).
 *
 *   pnpm test:e2e                                  build, start on :3123, test
 *   BASE_URL=http://localhost:6530 pnpm test:e2e   test an already-running server
 *                                                  (e.g. the Docker container)
 */
const port = Number(process.env.E2E_PORT ?? 3123);
const externalBaseUrl = process.env.BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Fail the build on CI if a `test.only` was left in.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",

  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${port}`,
    trace: "on-first-retry",
    actionTimeout: 10_000,
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  webServer: externalBaseUrl
    ? undefined
    : {
        // CI builds in an earlier step and sets E2E_SKIP_BUILD to reuse it.
        command: `${process.env.E2E_SKIP_BUILD ? "" : "pnpm build && "}pnpm start:standalone`,
        env: { PORT: String(port) },
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        stdout: "pipe",
      },
});
