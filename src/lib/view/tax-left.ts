import type { Db } from "@/db";
import { getBtwSettings } from "@/lib/btw/settings";
import { getBtwSummary } from "@/lib/btw/summary";
import { loadIncomeTax } from "@/lib/income-tax/state";
import { getIncomeTaxSummary } from "@/lib/income-tax/summary";
import { getSavingsSummary } from "@/lib/savings/summary";

/**
 * What is still to be put aside for the BTW and for the income tax (cents), for the current month, when the pots sit
 * inside the savings: what is to be set aside, less what the pot already holds (the tax cards' own figure). Nothing is
 * ever "moved" then, so the budget's monthly share would stay open for good. A null part is not capped: that pot is not
 * in the savings, or the month is not the current one (the pots are worked out for today).
 */
export async function taxStillToSetAside(
  db: Db,
  month: string,
  today: string,
  savings?: Awaited<ReturnType<typeof getSavingsSummary>>,
): Promise<{ btw: number | null; incomeTax: number | null }> {
  // The pots are worked out for today, so only the current month is corrected.
  if (month !== today.slice(0, 7)) return { btw: null, incomeTax: null };
  const { potInSavings } = await getBtwSettings(db);
  const held = savings ?? (await getSavingsSummary(db, { today }));
  const incomeTax = await loadIncomeTax(db);
  const btw = potInSavings
    ? Math.max((await getBtwSummary(db, { today })).toSetAside - (held.btwPot ?? 0), 0)
    : null;
  const tax = incomeTax.potInSavings
    ? Math.max(
        (await getIncomeTaxSummary(db, { today, state: incomeTax })).toSetAside -
          (held.incomeTaxPot ?? 0),
        0,
      )
    : null;
  return { btw, incomeTax: tax };
}
