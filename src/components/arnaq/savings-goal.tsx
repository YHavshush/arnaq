"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { api, euroInputToCents } from "@/lib/client/api";
import { formatter } from "@/lib/view/format";
import { ErrorLine, Field, PrimaryButton, inputClass } from "./form";
import { useSaveSavingsBalance } from "./savings-balance";
import { useToast } from "./toast";

const toInput = (cents: number | null, locale: Locale) =>
  cents === null ? "" : (cents / 100).toFixed(2).replace(".", locale === "nl" ? "," : ".");

/**
 * The savings goal (a total) and what the savings hold today. The total counts on from the last balance (typed here or
 * on Today, or read from a statement): changing the field sets a new balance for today.
 */
export function SavingsGoal({
  goal,
  saved,
  anchor,
  anchorDate,
}: {
  goal: number | null;
  /** What arnaq counts in savings now (cents). */
  saved: number;
  /** The balance the total counts on from, and its day; null until one is known. */
  anchor: number | null;
  anchorDate: string | null;
}) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const s = t.ui.settings.savings;
  const known = anchor !== null && anchorDate !== null;
  const shownBalance = known ? toInput(Math.max(saved, 0), locale) : "";
  const [goalText, setGoalText] = useState(toInput(goal, locale));
  const [balanceText, setBalanceText] = useState(shownBalance);
  const [error, setError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState(false);
  const [busy, startTransition] = useTransition();
  const { toast } = useToast();
  const saveBalance = useSaveSavingsBalance();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNote(false);
    const g = goalText.trim() === "" ? null : euroInputToCents(goalText);
    const balanceChanged = balanceText.trim() !== "" && balanceText.trim() !== shownBalance;
    const b = balanceChanged ? euroInputToCents(balanceText) : null;
    if ((goalText.trim() !== "" && g === null) || (balanceChanged && b === null))
      return setError(s.errAmount);
    const res = await api("PUT", "/api/savings/settings", { goal: g });
    if (!res.ok) return setError(res.error);
    let message: string = s.saved;
    if (b !== null) {
      const bal = await saveBalance(b);
      if (!bal.ok) return setError(bal.error);
      message = bal.message;
    }
    setSavedNote(true);
    toast(message);
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={submit} className="glass grid gap-4 p-4">
      <p className="text-ink-muted max-w-[56ch] text-[15px]">{s.intro}</p>
      <Field label={s.balanceLabel} hint={s.balanceHint}>
        <input
          inputMode="decimal"
          value={balanceText}
          onChange={(e) => setBalanceText(e.target.value)}
          placeholder={t.ui.savingsBalance.placeholder}
          className={inputClass}
        />
      </Field>
      {known && (
        <p className="text-ink-muted max-w-[56ch] px-1 text-[14px]">
          {s.anchorNote(formatter(locale).euro(anchor), formatter(locale).dayLabel(anchorDate))}
        </p>
      )}
      <Field label={s.goalLabel} hint={s.goalHint}>
        <input
          inputMode="decimal"
          value={goalText}
          onChange={(e) => setGoalText(e.target.value)}
          placeholder={s.goalPlaceholder}
          className={inputClass}
        />
      </Field>
      <ErrorLine message={error} />
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton type="submit" disabled={busy}>
          {s.save}
        </PrimaryButton>
        <span className="text-ink-muted text-[14px]" aria-live="polite">
          {savedNote ? s.saved : ""}
        </span>
      </div>
    </form>
  );
}
