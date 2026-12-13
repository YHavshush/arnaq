"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/i18n/client";
import { api, euroInputToCents } from "@/lib/client/api";
import type { SavingsBalanceCheck, SavingsPrompt } from "@/lib/savings/balance";
import { formatter } from "@/lib/view/format";
import { ErrorLine, Field, GhostButton, PrimaryButton, inputClass } from "./form";
import { useToast } from "./toast";

/** Send today's savings balance; answers the sentence to show (what changed), or an error. */
export function useSaveSavingsBalance() {
  const { locale, t } = useI18n();
  const s = t.ui.savingsBalance;
  const { euroExact } = formatter(locale);
  return async (
    amount: number,
  ): Promise<{ ok: true; message: string } | { ok: false; error: string }> => {
    const res = await api<{ check: SavingsBalanceCheck | null }>("PUT", "/api/savings/balance", {
      amount,
    });
    if (!res.ok) return res;
    const c = res.data.check;
    const diff = c ? euroExact(Math.abs(c.difference)) : "";
    const message =
      c === null
        ? s.first(euroExact(amount))
        : c.status === "match"
          ? s.match
          : c.status === "interest"
            ? s.interest(diff)
            : c.difference > 0
              ? s.more(diff)
              : s.less(diff);
    return { ok: true, message };
  };
}

/**
 * On Today: asks once what the savings hold ("setup"), and later, when the last balance is old, whether arnaq's total
 * still matches the bank ("check"). Answering sets the balance for today; the moves after it count on top.
 */
export function SavingsBalanceCard({ prompt }: { prompt: NonNullable<SavingsPrompt> }) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const s = t.ui.savingsBalance;
  const f = formatter(locale);
  const save = useSaveSavingsBalance();
  const { toast } = useToast();
  const [typing, setTyping] = useState(prompt.kind === "setup");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  async function send(amount: number | null) {
    setError(null);
    if (amount === null) return setError(t.ui.settings.savings.errAmount);
    setBusy(true);
    const res = await save(amount);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(res.message);
    startTransition(() => router.refresh());
  }

  return (
    <section className="glass mt-4 mb-6 grid gap-3 p-4" aria-labelledby="savings-balance-title">
      <h2 id="savings-balance-title" className="text-[17px] font-semibold">
        {prompt.kind === "setup" ? s.setupTitle : s.checkTitle}
      </h2>
      <p className="text-ink-muted max-w-[56ch] text-[15px]">
        {prompt.kind === "setup"
          ? s.setupBody
          : s.checkBody(f.euroExact(prompt.saved), f.dayLabel(prompt.since))}
      </p>
      {typing ? (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send(euroInputToCents(text));
          }}
        >
          <Field label={s.label}>
            <input
              inputMode="decimal"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={s.placeholder}
              className={inputClass}
              autoFocus={prompt.kind === "check"}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton type="submit" disabled={busy}>
              {s.save}
            </PrimaryButton>
            {prompt.kind === "setup" && (
              <GhostButton type="button" disabled={busy} onClick={() => void send(0)}>
                {s.none}
              </GhostButton>
            )}
          </div>
        </form>
      ) : (
        prompt.kind === "check" && (
          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton
              type="button"
              disabled={busy}
              onClick={() => void send(Math.max(prompt.saved, 0))}
            >
              {s.yes}
            </PrimaryButton>
            <GhostButton type="button" disabled={busy} onClick={() => setTyping(true)}>
              {s.no}
            </GhostButton>
          </div>
        )
      )}
      <ErrorLine message={error} />
    </section>
  );
}
