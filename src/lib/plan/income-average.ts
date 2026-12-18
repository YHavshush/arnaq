import { type Db } from "@/db";
import { averageCents } from "@/lib/forecast/variable";
import { addMonths } from "@/lib/recurring/dates";
import { getOccurrences } from "@/lib/recurring/occurrences";

/** How many months back the suggestion looks. */
export const AVERAGE_MONTHS = 3;

export interface IncomeAverage {
  /** Average monthly money actually received, cents. */
  amount: number;
  /** The months it is based on, oldest first. */
  months: string[];
}

/**
 * The average of what one income item really brought in during the last three months before `current` (the current
 * month never counts, it is not finished). Only when every one of those months has a real, matched payment: a month
 * with only an expected amount is not evidence, and fewer than three months is too little to average. Payments in the
 * same month add up. Whole cents, rounded half up like the spending averages.
 */
export function averageOfPayments(
  occurrences: readonly { month: string; actualAmount: number | null }[],
  current: string,
): IncomeAverage | null {
  const months = Array.from({ length: AVERAGE_MONTHS }, (_, i) =>
    addMonths(current, i - AVERAGE_MONTHS),
  );
  let total = 0;
  for (const month of months) {
    const received = occurrences
      .filter((o) => o.month === month && o.actualAmount !== null)
      .reduce((sum, o) => sum + (o.actualAmount as number), 0);
    if (received <= 0) return null;
    total += received;
  }
  return { amount: averageCents(total, AVERAGE_MONTHS), months };
}

/** The suggestion for every income item that has one, by item id. */
export async function loadIncomeAverages(
  db: Db,
  current: string,
): Promise<Map<number, IncomeAverage>> {
  const occurrences = await getOccurrences(db, {
    from: addMonths(current, -AVERAGE_MONTHS),
    to: addMonths(current, -1),
  });
  const byItem = new Map<number, typeof occurrences>();
  for (const o of occurrences) {
    if (o.type !== "income") continue;
    byItem.set(o.recurringItemId, [...(byItem.get(o.recurringItemId) ?? []), o]);
  }
  const out = new Map<number, IncomeAverage>();
  for (const [id, list] of byItem) {
    const average = averageOfPayments(list, current);
    if (average) out.set(id, average);
  }
  return out;
}
