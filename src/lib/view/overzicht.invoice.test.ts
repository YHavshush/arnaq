import { describe, expect, it } from "vitest";
import { setTotalBudget } from "@/lib/budget/budgets";
import { replaceBtwClients } from "@/lib/btw/clients";
import { setup } from "@/lib/recurring/test-utils";
import { loadOverzicht } from "./load";

const TODAY = "2026-12-15";

/**
 * Invented numbers. Total budget for December: 1,750.00, typed. 600.00 spent on groceries so far. The client (BTW 21%,
 * pays in the month of the invoice) paid 6,050.00 on 1 December (BTW inside it: 1,050.00).
 */
async function world(invoice: boolean) {
  const s = await setup();
  await replaceBtwClients(s.db, [{ name: "Featurn", paymentLag: 0, vatPercent: 21 }]);
  await s.cover("2026-12");
  await s.tx("2026-12-05", -60000, {
    categoryId: await s.cat("Boodschappen"),
    balanceAfter: 400000,
  });
  if (invoice)
    await s.tx("2026-12-01", 605000, { counterparty: "Featurn B.V.", balanceAfter: 1005000 });
  await setTotalBudget(s.db, "2026-12", 175000);
  return s;
}

describe("Today after a large client invoice", () => {
  it("is not over budget because income arrived: the same spending gives the same free amount", async () => {
    const without = await loadOverzicht((await world(false)).db, "2026-12", TODAY, "en");
    const withInvoice = await loadOverzicht((await world(true)).db, "2026-12", TODAY, "en");
    // 1,750.00 - 600.00 spent = 1,150.00 free without the invoice.
    expect(without.free).toBe(115000);
    expect(withInvoice.free).toBe(without.free);
  });

  it("says the tax inside the invoice on the income tile, in both languages", async () => {
    const s = await world(true);
    const en = await loadOverzicht(s.db, "2026-12", TODAY, "en");
    const nl = await loadOverzicht(s.db, "2026-12", TODAY, "nl");
    expect(en.tiles.find((t) => t.key === "inkomen")?.sub).toBe("€1,050 to set aside for tax");
    expect(nl.tiles.find((t) => t.key === "inkomen")?.sub).toContain("opzij voor belasting");
    const none = await loadOverzicht((await world(false)).db, "2026-12", TODAY, "en");
    expect(none.tiles.find((t) => t.key === "inkomen")?.sub).not.toContain("tax");
  });
});
