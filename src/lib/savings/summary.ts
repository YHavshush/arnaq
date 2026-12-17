import { and, eq } from "drizzle-orm";
import { schema, type Db } from "@/db";
import { readOnce } from "@/db/read-cache";
import { getBtwSettings } from "@/lib/btw/settings";
import { getBtwSummary, mentions } from "@/lib/btw/summary";
import { taxPots } from "@/lib/income-tax/pot";
import { isIncomeTaxPocketMove, loadIncomeTax } from "@/lib/income-tax/state";
import { getIncomeTaxSummary } from "@/lib/income-tax/summary";
import { getSavingsSettings } from "./settings";

export interface SavingsSummary {
  goal: number | null;
  /** Saved before the first upload (cents). */
  start: number;
  /**
   * Where the savings stand now (cents; can be negative). With a balance reported by a statement: that balance plus
   * the savings moves after its date. Otherwise: the typed start plus every deposit minus withdrawal.
   */
  saved: number;
  /** True when `saved` is anchored to a balance a statement reported. */
  anchored: boolean;
  /** The day that reported balance is for. */
  anchorDate: string | null;
  /** Deposits minus withdrawals in the month shown (cents). */
  thisMonth: number;
  /** How many transactions are in the Savings category. */
  lines: number;
  /**
   * With "My BTW pot is part of my savings" on: the part of `saved` counted as BTW money (cents, see btwPot); 0 or left
   * out otherwise. `saved` still holds it (net worth counts the savings once); the goal does not (goalSaved).
   */
  btwPot?: number;
  /**
   * With "My income tax pot is part of my savings" on: the part of `saved` counted as income tax money, from what the
   * BTW pot leaves (cents, see taxPots); 0 or left out otherwise. Like the BTW pot, still inside `saved`.
   */
  incomeTaxPot?: number;
}

const monthRange = (today: string) => {
  const [y, m] = today.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, "0");
  return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${String(last).padStart(2, "0")}` };
};

/**
 * Money that left the current account for savings is a deposit (saved goes up); money that came back
 * out of savings is a withdrawal (saved goes down). Only rows in the account's own currency count.
 * The BTW pocket is not savings: that money is owed to the tax office, so its moves are left out.
 */
export function getSavingsSummary(
  db: Db,
  opts: { today: string; month?: string },
): Promise<SavingsSummary> {
  return readOnce(db, `savingsSummary:${opts.today}:${opts.month ?? opts.today.slice(0, 7)}`, () =>
    readSavingsSummary(db, opts),
  );
}

async function readSavingsSummary(
  db: Db,
  opts: { today: string; month?: string },
): Promise<SavingsSummary> {
  // `month` (YYYY-MM) is the month shown on the page; without it, the month of `today`.
  const { from, to } = monthRange(opts.month ? `${opts.month}-01` : opts.today);
  const [settings, { pocket, potInSavings }, incomeTax] = await Promise.all([
    getSavingsSettings(db),
    getBtwSettings(db),
    loadIncomeTax(db),
  ]);
  const moves = (
    await db
      .select({
        date: schema.transactions.date,
        amount: schema.transactions.amount,
        counterparty: schema.transactions.counterparty,
        description: schema.transactions.description,
      })
      .from(schema.transactions)
      .innerJoin(schema.categories, eq(schema.categories.id, schema.transactions.categoryId))
      .innerJoin(schema.accounts, eq(schema.accounts.id, schema.transactions.accountId))
      .where(
        and(
          eq(schema.categories.type, "savings"),
          eq(schema.transactions.currency, schema.accounts.currency),
        ),
      )
  ).filter(
    (r) =>
      !mentions([r.counterparty, r.description], pocket) && !isIncomeTaxPocketMove(r, incomeTax),
  );
  // With a statement's savings balance, only the moves after its date add to it.
  const counted = moves.filter((r) => settings.anchorDate === null || r.date > settings.anchorDate);
  const deposited = (rows: typeof moves) => rows.reduce((s, r) => s - r.amount, 0);
  const saved = (settings.anchor ?? settings.start) + deposited(counted);
  // The pots are what the savings hold for the BTW and then the income tax now (today), whatever month is shown.
  const pots =
    potInSavings || incomeTax.potInSavings
      ? taxPots({
          saved,
          btw: {
            on: potInSavings,
            toSetAside: potInSavings
              ? (await getBtwSummary(db, { today: opts.today })).toSetAside
              : 0,
          },
          incomeTax: {
            on: incomeTax.potInSavings,
            toSetAside: incomeTax.potInSavings
              ? (await getIncomeTaxSummary(db, { today: opts.today, state: incomeTax })).toSetAside
              : 0,
          },
        })
      : null;
  const pot = pots?.btw.pot ?? 0;
  return {
    goal: settings.goal,
    start: settings.start,
    saved,
    anchored: settings.anchor !== null,
    anchorDate: settings.anchorDate,
    thisMonth: deposited(moves.filter((r) => r.date >= from && r.date <= to)),
    lines: counted.length,
    btwPot: pot,
    incomeTaxPot: pots?.incomeTax.pot ?? 0,
  };
}
