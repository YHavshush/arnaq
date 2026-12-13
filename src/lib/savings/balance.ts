import type { Db } from "@/db";
import { savingsStatus, type SavingsCheck } from "./check";
import { SavingsError, setSavingsAnchor, type SavingsSettings } from "./settings";
import { getSavingsSummary, type SavingsSummary } from "./summary";

/** After this many days without a new balance, Today asks whether the savings still match the bank. */
export const CHECK_AFTER_DAYS = 60;

export type SavingsBalanceCheck = Pick<
  SavingsCheck,
  "expected" | "actual" | "difference" | "status"
>;

/**
 * The person types what their savings hold today, as their bank app shows it. That becomes the balance the total counts
 * on from (moves after today add to it), so it only has to be typed once. Typing it again later corrects any drift; the
 * check says how far it was from what arnaq expected (null the first time, when nothing was known).
 */
export async function setSavingsBalance(
  db: Db,
  input: { amount: number; today: string },
): Promise<{ settings: SavingsSettings; check: SavingsBalanceCheck | null }> {
  if (!Number.isSafeInteger(input.amount) || input.amount < 0)
    throw new SavingsError("The savings balance must be a positive amount.");
  const before = await getSavingsSummary(db, { today: input.today });
  const known = before.anchored || before.start > 0;
  const settings = await setSavingsAnchor(db, { amount: input.amount, asOf: input.today });
  if (!known) return { settings, check: null };
  const difference = input.amount - before.saved;
  return {
    settings,
    check: {
      expected: before.saved,
      actual: input.amount,
      difference,
      status: savingsStatus(difference),
    },
  };
}

export type SavingsPrompt =
  { kind: "setup" } | { kind: "check"; saved: number; since: string } | null;

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/**
 * What Today asks about the savings: the balance once when none is known ("setup"), and, when the last one is old,
 * whether the total still matches the bank ("check"). Null when nothing needs asking.
 */
export function savingsPrompt(
  s: Pick<SavingsSummary, "anchored" | "anchorDate" | "saved">,
  today: string,
): SavingsPrompt {
  if (!s.anchored || s.anchorDate === null) return { kind: "setup" };
  if (daysBetween(s.anchorDate, today) >= CHECK_AFTER_DAYS)
    return { kind: "check", saved: s.saved, since: s.anchorDate };
  return null;
}
