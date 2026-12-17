import { and, eq, gte, inArray, lte } from "drizzle-orm";
import { schema, type Db } from "@/db";
import { addDays, daysBetween } from "./dates";
import { RecurringError } from "./errors";
import { updateRecurringItem } from "./items";
import { savingsCategoryIds } from "./matching";
import { identityMatches } from "./normalise";
import { matchWindowDays, type RecurringType } from "./occurrences";
import { syncRecurring } from "./sync";

/** A payment older than this many days is not asked about any more. */
export const AMOUNT_CHANGE_DAYS = 45;
/** A difference smaller than this (cents) or this share is rounding, not a new price. */
const MIN_DIFF_CENTS = 50;
const MIN_DIFF_PERCENT = 2;
/** The new amount must be between half and one and a half times the old: outside that it is a double charge or a refund. */
const MAX_RATIO_PERCENT = 150;
const MIN_RATIO_PERCENT = 50;

/**
 * Pure: is `paid` a new amount for an item that expects `expected` (both positive cents)? Not when the difference is
 * tiny, and not when it is so large that it looks like a one-off (a double charge, a partial refund).
 */
export function isAmountChange(expected: number, paid: number): boolean {
  const diff = Math.abs(paid - expected);
  if (diff < MIN_DIFF_CENTS || diff * 100 < expected * MIN_DIFF_PERCENT) return false;
  return paid * 100 <= expected * MAX_RATIO_PERCENT && paid * 100 >= expected * MIN_RATIO_PERCENT;
}

export interface AmountChange {
  itemId: number;
  itemName: string;
  type: RecurringType;
  transactionId: number;
  /** Day of the payment. */
  date: string;
  /** Positive cents: what the item expects now, and what was really paid or received. */
  oldAmount: number;
  newAmount: number;
  /** The unmatched occurrence this payment would take over; null when it is matched already. */
  openOccurrenceId: number | null;
}

/**
 * Fixed items whose latest payment (last 45 days) was for another amount than the item expects. The payment is the
 * item's by payee, sign and date window, whether or not it was matched (an item with tolerance matches a changed
 * amount, an item without leaves it unmatched). Only the newest payment per item counts, and not one the person
 * already waved through ("Just this once").
 */
export async function findAmountChanges(db: Db, opts: { today: string }): Promise<AmountChange[]> {
  const items = await db
    .select()
    .from(schema.recurringItems)
    .where(eq(schema.recurringItems.active, true));
  if (items.length === 0) return [];
  const savings = await savingsCategoryIds(db);
  const since = addDays(opts.today, -AMOUNT_CHANGE_DAYS);

  const txs = (
    await db
      .select({ t: schema.transactions, accountCurrency: schema.accounts.currency })
      .from(schema.transactions)
      .innerJoin(schema.accounts, eq(schema.accounts.id, schema.transactions.accountId))
      .where(
        and(
          gte(schema.transactions.date, since),
          lte(schema.transactions.date, opts.today),
          eq(schema.transactions.isInternalTransfer, false),
        ),
      )
  )
    .filter(({ t, accountCurrency }) => t.currency === accountCurrency)
    .map(({ t }) => t);
  if (txs.length === 0) return [];

  const occurrences = await db
    .select()
    .from(schema.recurringOccurrences)
    .where(
      inArray(
        schema.recurringOccurrences.recurringItemId,
        items.map((i) => i.id),
      ),
    );

  const out: AmountChange[] = [];
  for (const item of items) {
    if (item.categoryId !== null && savings.has(item.categoryId)) continue;
    const mine = occurrences.filter((o) => o.recurringItemId === item.id);
    const window = matchWindowDays(item.type);
    let newest: { t: (typeof txs)[number]; open: number | null } | null = null;
    for (const t of txs) {
      if (item.type === "expense" ? t.amount >= 0 : t.amount <= 0) continue;
      if (!identityMatches(item, t)) continue;
      let open: number | null = null;
      if (t.matchedOccurrenceId !== null) {
        if (!mine.some((o) => o.id === t.matchedOccurrenceId)) continue;
      } else {
        const near = mine
          .filter(
            (o) =>
              (o.status === "expected" || o.status === "missed") &&
              Math.abs(daysBetween(o.expectedDate, t.date)) <= window,
          )
          .sort(
            (a, b) =>
              Math.abs(daysBetween(a.expectedDate, t.date)) -
                Math.abs(daysBetween(b.expectedDate, t.date)) || a.id - b.id,
          )[0];
        if (!near) continue;
        open = near.id;
      }
      if (!newest || t.date > newest.t.date || (t.date === newest.t.date && t.id > newest.t.id))
        newest = { t, open };
    }
    if (!newest) continue;
    const paid = Math.abs(newest.t.amount);
    if (!isAmountChange(item.expectedAmount, paid)) continue;
    if (item.amountPromptDismissedTxId === newest.t.id) continue;
    out.push({
      itemId: item.id,
      itemName: item.name,
      type: item.type,
      transactionId: newest.t.id,
      date: newest.t.date,
      oldAmount: item.expectedAmount,
      newAmount: paid,
      openOccurrenceId: newest.open,
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.itemId - b.itemId);
}

async function requireChange(
  db: Db,
  itemId: number,
  transactionId: number,
  today: string,
): Promise<AmountChange> {
  const change = (await findAmountChanges(db, { today })).find(
    (c) => c.itemId === itemId && c.transactionId === transactionId,
  );
  if (!change) throw new RecurringError("That payment is not a changed amount for this item.");
  return change;
}

/** "Just this once": do not ask about this payment again. The next different payment asks again. */
export async function dismissAmountChange(
  db: Db,
  opts: { itemId: number; transactionId: number; today?: string },
): Promise<void> {
  if (opts.today) await requireChange(db, opts.itemId, opts.transactionId, opts.today);
  await db
    .update(schema.recurringItems)
    .set({ amountPromptDismissedTxId: opts.transactionId })
    .where(eq(schema.recurringItems.id, opts.itemId));
}

/**
 * "Update": the item expects the paid amount from now on (its tolerance keeps the same share). Past months stay as
 * they were (see updateRecurringItem); an unmatched payment becomes this month's payment at the new amount.
 */
export async function applyAmountChange(
  db: Db,
  opts: { itemId: number; transactionId: number; today: string },
): Promise<void> {
  await db.transaction(async (tx) => {
    const change = await requireChange(tx, opts.itemId, opts.transactionId, opts.today);
    const [item] = await tx
      .select()
      .from(schema.recurringItems)
      .where(eq(schema.recurringItems.id, opts.itemId));
    await updateRecurringItem(
      tx,
      opts.itemId,
      {
        expectedAmount: change.newAmount,
        tolerance: Math.round((change.newAmount * item.tolerance) / item.expectedAmount),
      },
      { today: opts.today },
    );
    if (change.openOccurrenceId !== null) {
      await tx
        .update(schema.recurringOccurrences)
        .set({ expectedAmount: change.newAmount })
        .where(eq(schema.recurringOccurrences.id, change.openOccurrenceId));
      await syncRecurring(tx, { throughMonth: null, today: opts.today });
    }
  });
}
