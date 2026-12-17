import { describe, expect, it } from "vitest";
import {
  applyAmountChange,
  dismissAmountChange,
  findAmountChanges,
  isAmountChange,
} from "./amount-change";
import { createRecurringItem } from "./items";
import { setup } from "./test-utils";

const TODAY = "2026-12-12";

describe("isAmountChange", () => {
  it("ignores tiny differences (under 50 cents or under 2%)", () => {
    expect(isAmountChange(1099, 1099)).toBe(false);
    expect(isAmountChange(1099, 1120)).toBe(false); // 21 cents
    expect(isAmountChange(100000, 101500)).toBe(false); // 1.5%
  });
  it("counts a real change, up or down", () => {
    expect(isAmountChange(1099, 1199)).toBe(true);
    expect(isAmountChange(1199, 1099)).toBe(true);
    expect(isAmountChange(100000, 105000)).toBe(true);
  });
  it("ignores a double charge or a partial refund (outside half..1.5 times)", () => {
    expect(isAmountChange(1099, 2198)).toBe(false);
    expect(isAmountChange(1099, 500)).toBe(false);
    expect(isAmountChange(1000, 1500)).toBe(true);
    expect(isAmountChange(1000, 1501)).toBe(false);
  });
});

async function spotify(db: Awaited<ReturnType<typeof setup>>["db"], extra = {}) {
  return await createRecurringItem(
    db,
    {
      name: "Spotify",
      type: "expense",
      matchCounterparty: "Spotify",
      expectedAmount: 1099,
      dayOfMonth: 10,
      startDate: "2026-10-01",
      ...extra,
    },
    { today: TODAY },
  );
}

describe("findAmountChanges", () => {
  it("finds a payment above the tolerance that no occurrence took", async () => {
    const { db, tx } = await setup();
    const item = await spotify(db);
    const t = await tx("2026-12-10", -1199, { counterparty: "Spotify AB" });
    // sync runs on create; run again so the payment is seen (it will not match: amount outside tolerance 0)
    const found = await findAmountChanges(db, { today: TODAY });
    expect(found).toEqual([
      expect.objectContaining({
        itemId: item.id,
        transactionId: t.id,
        oldAmount: 1099,
        newAmount: 1199,
      }),
    ]);
  });

  it("finds a matched payment when the item's tolerance let a different amount through", async () => {
    const { db, tx } = await setup();
    await spotify(db, { tolerance: 110 });
    await tx("2026-12-10", -1199, { counterparty: "Spotify" });
    const { syncRecurring } = await import("./sync");
    await syncRecurring(db, { throughMonth: "2026-12", today: TODAY });
    const found = await findAmountChanges(db, { today: TODAY });
    expect(found).toHaveLength(1);
    expect(found[0].newAmount).toBe(1199);
  });

  it("finds nothing for the same amount, a tiny difference, a double charge or another payee", async () => {
    const { db, tx } = await setup();
    await spotify(db);
    await tx("2026-12-10", -1099, { counterparty: "Spotify" });
    await tx("2026-12-09", -1110, { counterparty: "Spotify" });
    await tx("2026-12-11", -2198, { counterparty: "Spotify" });
    await tx("2026-12-10", -1299, { counterparty: "Netflix" });
    expect(await findAmountChanges(db, { today: TODAY })).toEqual([]);
  });

  it("ignores payments outside the date window, older than 45 days, and money in for a cost", async () => {
    const { db, tx } = await setup();
    await spotify(db);
    await tx("2026-12-20", -1299, { counterparty: "Spotify" }); // 10 days after expected
    await tx("2026-10-10", -1299, { counterparty: "Spotify" }); // old
    await tx("2026-12-10", 1299, { counterparty: "Spotify" }); // refund
    expect(await findAmountChanges(db, { today: "2026-12-21" })).toEqual([]);
  });

  it("works for income too", async () => {
    const { db, tx } = await setup();
    const item = await createRecurringItem(
      db,
      {
        name: "Client",
        type: "income",
        matchCounterparty: "Client BV",
        expectedAmount: 200000,
        dayOfMonth: 5,
        startDate: "2026-10-01",
      },
      { today: TODAY },
    );
    await tx("2026-12-06", 210000, { counterparty: "Client BV" });
    const found = await findAmountChanges(db, { today: TODAY });
    expect(found.map((f) => [f.itemId, f.oldAmount, f.newAmount])).toEqual([
      [item.id, 200000, 210000],
    ]);
  });

  it("only offers the newest payment per item", async () => {
    const { db, tx } = await setup();
    await spotify(db, { startDate: "2026-11-01" });
    await tx("2026-11-10", -1199, { counterparty: "Spotify" });
    const newest = await tx("2026-12-10", -1299, { counterparty: "Spotify" });
    const found = await findAmountChanges(db, { today: TODAY });
    expect(found.map((f) => f.transactionId)).toEqual([newest.id]);
  });

  it("stays quiet after 'Just this once' for that payment, but asks again for the next one", async () => {
    const { db, tx } = await setup();
    const item = await spotify(db);
    const t = await tx("2026-12-10", -1199, { counterparty: "Spotify" });
    await dismissAmountChange(db, { itemId: item.id, transactionId: t.id });
    expect(await findAmountChanges(db, { today: TODAY })).toEqual([]);
    await tx("2027-01-10", -1199, { counterparty: "Spotify" });
    const { syncRecurring } = await import("./sync");
    await syncRecurring(db, { throughMonth: "2027-01", today: "2027-01-12" });
    expect(await findAmountChanges(db, { today: "2027-01-12" })).toHaveLength(1);
  });
});

describe("applyAmountChange", () => {
  it("sets the new amount, takes the unmatched payment as this month's, and keeps past months", async () => {
    const { db, tx, occ, getTx } = await setup();
    const item = await spotify(db);
    await tx("2026-11-10", -1099, { counterparty: "Spotify" });
    const t = await tx("2026-12-10", -1199, { counterparty: "Spotify" });
    const { syncRecurring } = await import("./sync");
    await syncRecurring(db, { throughMonth: "2026-12", today: TODAY });
    await applyAmountChange(db, { itemId: item.id, transactionId: t.id, today: TODAY });

    const dec = await occ(item.id, "2026-12");
    expect(dec.status).toBe("matched");
    expect(dec.transactionId).toBe(t.id);
    expect(dec.expectedAmount).toBe(1199);
    expect((await occ(item.id, "2026-11")).expectedAmount).toBe(1099);
    expect((await getTx(t.id)).matchedOccurrenceId).toBe(dec.id);
    expect(await findAmountChanges(db, { today: TODAY })).toEqual([]);
  });

  it("keeps the same relative tolerance", async () => {
    const { db, tx } = await setup();
    const item = await spotify(db, { tolerance: 110 }); // 10%
    const t = await tx("2026-12-10", -1299, { counterparty: "Spotify" });
    const { getRecurringItem } = await import("./items");
    await applyAmountChange(db, { itemId: item.id, transactionId: t.id, today: TODAY });
    const after = await getRecurringItem(db, item.id);
    expect(after?.expectedAmount).toBe(1299);
    expect(after?.tolerance).toBe(130);
  });

  it("refuses a payment that is not a change for that item", async () => {
    const { db, tx } = await setup();
    const item = await spotify(db);
    const t = await tx("2026-12-10", -2198, { counterparty: "Spotify" });
    await expect(
      applyAmountChange(db, { itemId: item.id, transactionId: t.id, today: TODAY }),
    ).rejects.toThrow();
  });
});
