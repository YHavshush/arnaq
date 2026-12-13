"use client";

import { useId, useState } from "react";
import { useI18n } from "@/i18n/client";
import { api } from "@/lib/client/api";
import {
  DEFAULT_INCOME_TAX_POCKET_MATCH as DEFAULT_POCKET,
  MAX_INCOME_TAX_YEARS as MAX_YEARS,
  formatRatePercent,
  parseRatePercent,
} from "@/lib/income-tax/rate";
import type { IncomeTaxYear } from "@/lib/income-tax/years";
import { amountToInput, parseAmountInput } from "@/lib/view/plan-grid";
import { formatter } from "@/lib/view/format";
import { ChevronRight, Plus } from "lucide-react";
import {
  ErrorLine,
  Field,
  GhostButton,
  PrimaryButton,
  Switch,
  SwitchRow,
  inputClass,
} from "./form";
import { CardField, HowItWorks, SettingsCard } from "./settings-list";
import { SlideOrButton } from "./slide-to-confirm";
import { useAction } from "./use-action";

/**
 * The person's tax years: the rate the adviser gave, and the amount on the aanslag once it is in. Add, edit and remove;
 * removing asks first (a slide on a touch screen, a second button elsewhere), as with the BTW clients.
 */
export function IncomeTaxYears({ years, thisYear }: { years: IncomeTaxYear[]; thisYear: number }) {
  const { t, locale } = useI18n();
  const s = t.ui.incomeTax.settings;
  const { euro } = formatter(locale);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<number | null>(null);
  const { run, pending, error } = useAction();

  async function remove(id: number) {
    if (await run(() => api("DELETE", `/api/income-tax/years/${id}`), { success: s.yearRemoved }))
      setConfirming(null);
  }

  return (
    <SettingsCard>
      {years.length === 0 && !adding && (
        <p className="text-ink-muted px-4 py-3 text-[15px]">{s.noYears}</p>
      )}
      {years.map((y) =>
        editing === y.id ? (
          <div key={y.id} className="grid gap-4 px-4 py-3">
            <YearForm year={y} thisYear={thisYear} onDone={() => setEditing(null)} />
            {confirming === y.id ? (
              <div className="grid gap-2">
                <p className="text-[15px]">{s.removeQuestion(y.year)}</p>
                <div className="flex flex-wrap gap-2">
                  <SlideOrButton
                    label={t.ui.common.slide.remove}
                    disabled={pending}
                    onConfirm={() => void remove(y.id)}
                  >
                    <PrimaryButton
                      type="button"
                      disabled={pending}
                      onClick={() => void remove(y.id)}
                    >
                      {s.confirmRemoveYear}
                    </PrimaryButton>
                  </SlideOrButton>
                  <GhostButton type="button" onClick={() => setConfirming(null)}>
                    {t.ui.common.cancel}
                  </GhostButton>
                </div>
                <ErrorLine message={error} />
              </div>
            ) : (
              <button
                type="button"
                className="text-bad justify-self-start text-[15px] font-semibold"
                aria-label={s.removeYearLabel(y.year)}
                onClick={() => setConfirming(y.id)}
              >
                {s.removeYear}
              </button>
            )}
          </div>
        ) : (
          <button
            key={y.id}
            type="button"
            aria-label={s.editYearLabel(y.year)}
            onClick={() => {
              setAdding(false);
              setConfirming(null);
              setEditing(y.id);
            }}
            className="active:bg-soft flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors motion-reduce:transition-none"
          >
            <span className="min-w-0 flex-1">
              <span className="num block text-[16px]">{y.year}</span>
              <span className="text-ink-muted block text-[13px]">
                {s.yearSummary(
                  formatRatePercent(y.rate, locale),
                  y.knownAmount === null ? null : euro(y.knownAmount),
                )}
              </span>
            </span>
            <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-60" aria-hidden />
          </button>
        ),
      )}
      {adding ? (
        <div className="px-4 py-3">
          <YearForm thisYear={thisYear} onDone={() => setAdding(false)} />
        </div>
      ) : years.length >= MAX_YEARS ? (
        <p className="text-ink-muted px-4 py-3 text-[14px]">{s.yearLimit(MAX_YEARS)}</p>
      ) : (
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setConfirming(null);
            setAdding(true);
          }}
          className="text-accent active:bg-soft flex min-h-12 w-full items-center gap-2 px-4 text-left text-[15px] font-semibold transition-colors motion-reduce:transition-none"
        >
          <Plus className="size-4" aria-hidden />
          {s.addYear}
        </button>
      )}
      <HowItWorks title={s.how}>
        <p>{s.intro}</p>
        <p>{s.rule}</p>
      </HowItWorks>
    </SettingsCard>
  );
}

/** Add a tax year (no `year`) or edit one: the year, the rate in percent, and the amount on the aanslag if known. */
function YearForm({
  year,
  thisYear,
  onDone,
}: {
  year?: IncomeTaxYear;
  thisYear: number;
  onDone: () => void;
}) {
  const { t, locale } = useI18n();
  const s = t.ui.incomeTax.settings;
  const [taxYear, setTaxYear] = useState(String(year?.year ?? thisYear));
  const [rate, setRate] = useState(year ? formatRatePercent(year.rate, locale) : "");
  const [known, setKnown] = useState(
    year?.knownAmount == null ? "" : amountToInput(year.knownAmount, locale),
  );
  const { run, pending, error, setError } = useAction();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const bp = parseRatePercent(rate);
    if (bp === null) return setError(s.badRate);
    const amount = known.trim() === "" ? null : parseAmountInput(known);
    if (amount !== null && !amount.ok) return setError(s.badAmount);
    const body = {
      year: Number(taxYear),
      rate: bp,
      knownAmount: amount === null ? null : amount.cents,
    };
    const saved = await run(
      () =>
        year
          ? api("PATCH", `/api/income-tax/years/${year.id}`, body)
          : api("POST", "/api/income-tax/years", body),
      { success: year ? s.yearSaved : s.yearAdded },
    );
    if (saved) onDone();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label={s.yearLabel}>
        <input
          value={taxYear}
          onChange={(e) => setTaxYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
          inputMode="numeric"
          required
          autoComplete="off"
          className={inputClass}
        />
      </Field>
      <Field label={s.rateLabel} hint={s.rateHint}>
        <input
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          inputMode="decimal"
          required
          autoComplete="off"
          className={inputClass}
        />
      </Field>
      <Field label={s.knownLabel} hint={s.knownHint}>
        <input
          value={known}
          onChange={(e) => setKnown(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          className={inputClass}
        />
      </Field>
      <ErrorLine message={error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={pending}>
          {s.saveYear}
        </PrimaryButton>
        <GhostButton type="button" onClick={onDone}>
          {t.ui.common.cancel}
        </GhostButton>
      </div>
    </form>
  );
}

/** On or off, the word that marks a move to savings as income tax money, and whether the pot is part of the savings. */
export function IncomeTaxSettings({
  on,
  pocket,
  potInSavings,
}: {
  on: boolean;
  pocket: string;
  potInSavings: boolean;
}) {
  const { t } = useI18n();
  const s = t.ui.incomeTax.settings;
  const [isOn, setOn] = useState(on);
  const [pocketText, setPocketText] = useState(pocket);
  const [pot, setPot] = useState(potInSavings);
  const onHint = useId();
  const potHint = useId();
  const { run, pending, error } = useAction();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await run(
      () =>
        api("PUT", "/api/income-tax/settings", {
          on: isOn,
          pocket: pocketText,
          potInSavings: pot,
        }),
      { success: s.saved },
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <SettingsCard>
        <SwitchRow label={s.onLabel} hint={s.onHint} hintId={onHint}>
          <Switch checked={isOn} onChange={setOn} describedBy={onHint} />
        </SwitchRow>
        <CardField>
          <Field label={s.pocketLabel}>
            <input
              value={pocketText}
              onChange={(e) => setPocketText(e.target.value)}
              placeholder={DEFAULT_POCKET}
              maxLength={60}
              className={inputClass}
            />
          </Field>
        </CardField>
        <SwitchRow label={s.potLabel} hint={s.potShort} hintId={potHint}>
          <Switch checked={pot} onChange={setPot} describedBy={potHint} />
        </SwitchRow>
        <HowItWorks title={s.moneyHow}>
          <p>{s.pocketHint}</p>
          <p>{s.potHint}</p>
        </HowItWorks>
      </SettingsCard>
      <ErrorLine message={error} />
      <div>
        <PrimaryButton type="submit" disabled={pending}>
          {s.save}
        </PrimaryButton>
      </div>
    </form>
  );
}
