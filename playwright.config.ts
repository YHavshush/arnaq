import { defineConfig } from "@playwright/test";

/**
 * A small browser smoke test, run against a throwaway local copy of the app: `npm run test:e2e`.
 *
 * It never touches real data. The server starts on its own port with its own local database (data/pglite-e2e, git-ignored,
 * rebuilt on every run and filled with the made-up demo data of `npm run seed:demo`), and `npm run dev` signs in as the
 * local development user. An already running server is never reused, because it could be pointing at another database.
 *
 * First time on a computer: `npx playwright install chromium`. Where a Chromium is already installed, point
 * PLAYWRIGHT_CHROMIUM_PATH at it instead.
 */
const PORT = 3100;
const DB = "./data/pglite-e2e";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: "chromium",
    // A phone: narrow, touch, with the floating bar at the bottom.
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {},
    screenshot: "only-on-failure",
  },
  webServer: {
    // Next.js stops `next dev` on some starts to show a security notice (the installed version has an advisory) and
    // continues when the command is run again, so the server is started up to twice. Upgrading Next.js removes this.
    command: `rm -rf ${DB} && DATABASE_URL=${DB} npm run seed:demo && (DATABASE_URL=${DB} npm run dev -- --port ${PORT} || DATABASE_URL=${DB} npm run dev -- --port ${PORT})`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
