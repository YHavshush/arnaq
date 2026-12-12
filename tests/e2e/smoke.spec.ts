import { expect, test, type Page } from "@playwright/test";

/** The four screens of the bottom bar. */
const SCREENS = [
  { path: "/", name: "Today" },
  { path: "/forecast", name: "Ahead" },
  { path: "/fixed-costs", name: "Fixed" },
  { path: "/upload", name: "Add" },
] as const;

/** Console errors and failed requests seen while a page is open. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`exception: ${e.message}`));
  page.on("response", (r) => {
    if (r.status() >= 500) problems.push(`${r.status()} ${new URL(r.url()).pathname}`);
  });
  return problems;
}

for (const { path, name } of SCREENS) {
  test(`${name} opens without errors`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: /./ }).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });

  test(`${name}: the bottom bar does not cover the last thing on the page`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const bar = await page.locator("nav.liquid").boundingBox();
    const last = await page.evaluate(() => {
      const main = document.querySelector("main");
      const kids = main ? [...main.querySelectorAll("*")] : [];
      const bottoms = kids.map((el) => el.getBoundingClientRect().bottom).filter((b) => b > 0);
      return bottoms.length ? Math.max(...bottoms) : 0;
    });
    expect(bar).not.toBeNull();
    // Everything on the page ends above the bar (a little slack for shadows).
    expect(last).toBeLessThanOrEqual(bar!.y + 4);
  });
}

test("Today: one line says what was spent, split into fixed and everyday, and what came in", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText(/^Spent €[\d.,]+.*came in\.?/).first()).toBeVisible();
});

test("Today: an income row opens the transactions of its category", async ({ page }) => {
  await page.goto("/");
  const row = page
    .locator('a[href^="/category/"]')
    .filter({ hasText: /received|expected/i })
    .first();
  await expect(row).toBeVisible();
  await row.click();
  await expect(page).toHaveURL(/\/category\/\d+\?month=/);
});

test("Ahead: the ring shows net worth now, without a line about tax inside it", async ({
  page,
}) => {
  await page.goto("/forecast");
  await expect(page.getByText("net worth now")).toBeVisible();
  await expect(page.getByText(/^after .* (BTW|income tax)/)).toHaveCount(0);
});

test("Add: the page lists what was sorted automatically or what still needs sorting", async ({
  page,
}) => {
  await page.goto("/upload");
  await expect(page.getByText(/Sorted automatically|To sort|Sort these/i).first()).toBeVisible();
});
