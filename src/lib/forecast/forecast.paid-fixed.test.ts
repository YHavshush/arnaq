import { describe, expect, it } from "vitest";
import { createDb } from "@/db";
import { loadSample } from "@/lib/sample/sample";
import { loadPlan } from "@/lib/view/plan";
import { getForecast } from "./forecast";

// Mid-December: the sample's rent (790), health insurance (132), gym (29.99) and Spotify (10.99) are already paid,
// and their categories have budgets of 790, 132, 30 and 25.
const TODAY = "2026-12-13";

describe("a fixed cost already paid this month is not planned again from its category's budget", () => {
  it("the forecast's current month leaves only the budget beyond the fixed items as everyday spending", async () => {
    const db = await createDb(":memory:");
    await loadSample(db, TODAY);
    const f = await getForecast(db, { today: TODAY, months: 1, pastMonths: 0, basis: "budget" });
    const dec = f.months.find((m) => m.month === "2026-12")!;
    const cat = (name: string) => dec.categories.find((c) => c.name === name)!;
    expect(cat("Huur")).toMatchObject({ actual: 79000, variable: 0, total: 79000 });
    expect(cat("Zorgverzekering")).toMatchObject({ actual: 13200, variable: 0, total: 13200 });
    expect(cat("Sport").variable).toBe(1); // 30.00 budget less the 29.99 gym
    expect(cat("Abonnementen").variable).toBe(1401); // 25.00 budget less the 10.99 Spotify
  });

  it("Plan shows rent once: under fixed costs, not again under everyday spending", async () => {
    const db = await createDb(":memory:");
    await loadSample(db, TODAY);
    const plan = await loadPlan(db, TODAY, { months: 1, basis: "budget" });
    const dec = (name: string) =>
      plan.allCategories.find((r) => r.name === name)!.cells.find((c) => c.month === "2026-12")!;
    expect(dec("Huur").amount).toBe(0);
    expect(dec("Zorgverzekering").amount).toBe(0);
    expect(plan.sections.variable.some((r) => r.name === "Huur")).toBe(false);
  });
});
