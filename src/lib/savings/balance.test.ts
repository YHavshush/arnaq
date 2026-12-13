import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createDb, one, schema } from "@/db";
import { SAVINGS_CATEGORY } from "@/lib/categories/defaults";
import { CHECK_AFTER_DAYS, savingsPrompt, setSavingsBalance } from "./balance";
import { setSavingsAnchor, setSavingsSettings } from "./settings";
import { getSavingsSummary } from "./summary";

async function setup() {
  const db = await createDb(":memory:");
  const [account] = await db
    .insert(schema.accounts)
    .values({ name: "Revolut", bank: "revolut" })
    .returning();
  const savings = (await one(
    db.select().from(schema.categories).where(eq(schema.categories.name, SAVINGS_CATEGORY)),
  ))!.id;
  let n = 0;
  const tx = async (date: string, amount: number) =>
    one(
      db
        .insert(schema.transactions)
        .values({
          accountId: account.id,
          date,
          amount,
          importHash: `h${n++}`,
          categoryId: savings,
          isInternalTransfer: true,
        })
        .returning(),
    );
  return { db, tx };
}

describe("setSavingsBalance", () => {
  it("sets the balance for today, and moves after today count on top", async () => {
    const { db, tx } = await setup();
    await tx("2026-11-02", -50000); // before: already inside the typed balance
    const r = await setSavingsBalance(db, { amount: 300000, today: "2026-12-13" });
    expect(r.settings).toMatchObject({ anchor: 300000, anchorDate: "2026-12-13" });
    await tx("2026-12-20", -10000); // deposited 100 after
    expect((await getSavingsSummary(db, { today: "2026-12-21" })).saved).toBe(310000);
  });

  it("has nothing to compare with the first time", async () => {
    const { db } = await setup();
    const r = await setSavingsBalance(db, { amount: 100000, today: "2026-12-13" });
    expect(r.check).toBeNull();
  });

  it("says how far a new balance is from what arnaq expected", async () => {
    const { db, tx } = await setup();
    await setSavingsBalance(db, { amount: 100000, today: "2026-10-01" });
    await tx("2026-11-01", -20000);
    // Expected 1,200.00; the bank says 1,202.40: interest.
    const interest = await setSavingsBalance(db, { amount: 120240, today: "2026-12-13" });
    expect(interest.check).toMatchObject({
      expected: 120000,
      actual: 120240,
      difference: 240,
      status: "interest",
    });
    // Now 1,202.40 expected; the bank says 1,000.00: a move is missing.
    const off = await setSavingsBalance(db, { amount: 100000, today: "2026-12-14" });
    expect(off.check).toMatchObject({ difference: -20240, status: "off" });
    // The same as expected: a match.
    const same = await setSavingsBalance(db, { amount: 100000, today: "2026-12-15" });
    expect(same.check).toMatchObject({ difference: 0, status: "match" });
  });

  it("compares with the old typed start when there was no balance yet", async () => {
    const { db, tx } = await setup();
    await setSavingsSettings(db, { start: 50000 });
    await tx("2026-11-01", -10000);
    const r = await setSavingsBalance(db, { amount: 60000, today: "2026-12-13" });
    expect(r.check).toMatchObject({ expected: 60000, status: "match" });
  });

  it("replaces a statement balance from an earlier day", async () => {
    const { db } = await setup();
    await setSavingsAnchor(db, { amount: 80000, asOf: "2026-11-30" });
    const r = await setSavingsBalance(db, { amount: 90000, today: "2026-12-13" });
    expect(r.settings).toMatchObject({ anchor: 90000, anchorDate: "2026-12-13" });
  });

  it("refuses a negative or broken amount", async () => {
    const { db } = await setup();
    await expect(setSavingsBalance(db, { amount: -1, today: "2026-12-13" })).rejects.toThrow();
    await expect(setSavingsBalance(db, { amount: 1.5, today: "2026-12-13" })).rejects.toThrow();
  });
});

describe("savingsPrompt", () => {
  const known = { anchored: true, anchorDate: "2026-12-01", saved: 100000 };

  it("asks for the balance once when none is known", () => {
    expect(savingsPrompt({ anchored: false, anchorDate: null, saved: 0 }, "2026-12-13")).toEqual({
      kind: "setup",
    });
  });

  it("stays quiet while the balance is recent", () => {
    expect(savingsPrompt(known, "2026-12-13")).toBeNull();
  });

  it(`asks whether it still matches after ${CHECK_AFTER_DAYS} days`, () => {
    expect(savingsPrompt(known, "2027-01-29")).toBeNull(); // 59 days
    expect(savingsPrompt(known, "2027-01-30")).toEqual({
      kind: "check",
      saved: 100000,
      since: "2026-12-01",
    });
  });
});
