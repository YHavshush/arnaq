import { describe, expect, it } from "vitest";
import { setup } from "@/lib/recurring/test-utils";
import { syncRecurring } from "@/lib/recurring/sync";
import { averageOfPayments, loadIncomeAverages, AVERAGE_MONTHS } from "./income-average";

const pay = (month: string, actualAmount: number | null) => ({ month, actualAmount });

describe("averageOfPayments", () => {
  it("averages the three months before the current one", () => {
    const r = averageOfPayments(
      [pay("2026-09", 100_000), pay("2026-10", 200_000), pay("2026-11", 300_000)],
      "2026-12",
    );
    expect(r).toEqual({ amount: 200_000, months: ["2026-09", "2026-10", "2026-11"] });
    expect(AVERAGE_MONTHS).toBe(3);
  });

  it("rounds half up to whole cents", () => {
    // 1 + 1 + 2 = 4 cents over 3 months = 1.33 -> 1; 1 + 2 + 2 = 5 -> 1.67 -> 2
    expect(
      averageOfPayments([pay("2026-09", 1), pay("2026-10", 1), pay("2026-11", 2)], "2026-12")
        ?.amount,
    ).toBe(1);
    expect(
      averageOfPayments([pay("2026-09", 1), pay("2026-10", 2), pay("2026-11", 2)], "2026-12")
        ?.amount,
    ).toBe(2);
  });

  it("adds up two payments in the same month", () => {
    const r = averageOfPayments(
      [
        pay("2026-09", 100_000),
        pay("2026-09", 50_000),
        pay("2026-10", 150_000),
        pay("2026-11", 150_000),
      ],
      "2026-12",
    );
    expect(r?.amount).toBe(150_000);
  });

  it("is null with fewer than three months of real payments", () => {
    expect(
      averageOfPayments([pay("2026-10", 100_000), pay("2026-11", 100_000)], "2026-12"),
    ).toBeNull();
    expect(averageOfPayments([], "2026-12")).toBeNull();
  });

  it("is null when one of the three months has no real payment (expected only)", () => {
    expect(
      averageOfPayments(
        [pay("2026-09", 100_000), pay("2026-10", null), pay("2026-11", 100_000)],
        "2026-12",
      ),
    ).toBeNull();
  });

  it("ignores months outside the last three, including the current month", () => {
    const r = averageOfPayments(
      [
        pay("2026-08", 9_999_999),
        pay("2026-09", 100_000),
        pay("2026-10", 100_000),
        pay("2026-11", 100_000),
        pay("2026-12", 9_999_999),
      ],
      "2026-12",
    );
    expect(r?.amount).toBe(100_000);
  });

  it("works across a year change", () => {
    const r = averageOfPayments(
      [pay("2026-11", 100_000), pay("2026-12", 100_000), pay("2027-01", 100_000)],
      "2027-02",
    );
    expect(r?.months).toEqual(["2026-11", "2026-12", "2027-01"]);
  });
});

describe("loadIncomeAverages (real matched payments)", () => {
  async function world(paid: Record<string, number>) {
    const s = await setup();
    const client = await s.addItem({
      name: "Client",
      type: "income",
      matchCounterparty: "Client B.V.",
      expectedAmount: 200_000,
      tolerance: 500_000, // freelance income varies: any amount from this client counts
      dayOfMonth: 25,
      startDate: "2026-06-01",
      categoryId: await s.cat("Salaris / bijbaan"),
    });
    const rent = await s.addItem({
      name: "Huur",
      matchCounterparty: "Verhuurder",
      expectedAmount: 100_000,
      dayOfMonth: 1,
      startDate: "2026-06-01",
      categoryId: await s.cat("Huur"),
    });
    await s.cover("2026-09", "2026-10", "2026-11");
    for (const [month, cents] of Object.entries(paid))
      await s.tx(`${month}-25`, cents, { counterparty: "Client B.V." });
    for (const month of ["2026-09", "2026-10", "2026-11"])
      await s.tx(`${month}-01`, -100_000, { counterparty: "Verhuurder" });
    await syncRecurring(s.db, { throughMonth: "2026-12", today: "2026-12-02" });
    return { ...s, client, rent };
  }

  it("suggests the average of three real months for an income item, and not for expenses", async () => {
    const w = await world({ "2026-09": 100_000, "2026-10": 200_000, "2026-11": 300_000 });
    const found = await loadIncomeAverages(w.db, "2026-12");
    expect(found.get(w.client.id)).toEqual({
      amount: 200_000,
      months: ["2026-09", "2026-10", "2026-11"],
    });
    expect(found.has(w.rent.id)).toBe(false);
  });

  it("suggests nothing when one of the three months was not paid", async () => {
    const w = await world({ "2026-09": 100_000, "2026-11": 300_000 });
    expect((await loadIncomeAverages(w.db, "2026-12")).has(w.client.id)).toBe(false);
  });
});
