"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { useI18n } from "@/i18n/client";
import { formatter } from "@/lib/view/format";
import type { MonthParts } from "@/lib/view/month-parts";
import type { PrognosePoint } from "@/lib/view/prognose";

type Open = "income" | "expenses" | null;

/**
 * The three numbers of one month: income and expenses as two bars on one scale, and what is left. Tapping Income or
 * Expenses (the chevron says so) opens the parts underneath, one at a time; tapping it again closes it.
 */
export function MonthDetail({ point }: { point: PrognosePoint }) {
  const { locale, t } = useI18n();
  const { euro, euroSigned, dayLabel } = formatter(locale);
  const [open, setOpen] = useState<Open>(null);
  const panel = useId();
  // The two bars share one scale, so income against expenses reads at a glance.
  const scale = Math.max(point.income, point.expenses, 1);
  const row = (which: Exclude<Open, null>, label: string, value: number, bar: string) => (
    <button
      type="button"
      aria-expanded={open === which}
      aria-controls={panel}
      onClick={() => setOpen(open === which ? null : which)}
      className="focus-visible:ring-accent grid min-h-12 cursor-pointer gap-1.5 rounded-xl px-1 py-1.5 text-left outline-none focus-visible:ring-2 active:opacity-70"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1 text-[15px]">
          {label}
          <ChevronDown
            aria-hidden
            className={`text-ink-muted size-4 transition-transform ${open === which ? "rotate-180" : ""}`}
          />
        </span>
        <span className="num text-base font-semibold tracking-tight">{euro(value)}</span>
      </span>
      <span aria-hidden className="bg-track block h-1.5 overflow-hidden rounded-full">
        <i
          className={`block h-full rounded-full ${bar}`}
          style={{ width: `${(Math.max(value, 0) / scale) * 100}%` }}
        />
      </span>
    </button>
  );
  const growthColour = point.net > 0 ? "text-good" : point.net < 0 ? "text-bad" : "";
  const estimated = point.kind === "mixed" || point.kind === "forecast";

  return (
    <div className="grid gap-2">
      <div className="grid gap-1">
        {row(
          "income",
          estimated ? t.ui.chart.expectedIncome : t.ui.chart.income,
          point.income,
          "bg-good",
        )}
        {row(
          "expenses",
          estimated ? t.ui.chart.expectedExpenses : t.ui.chart.expenses,
          point.expenses,
          "bg-accent",
        )}
        <div className="border-hair num mt-1 flex items-baseline justify-between gap-3 border-t px-1 pt-2.5">
          <span className="text-[15px] font-semibold">{t.ui.chart.growth}</span>
          <span className={`text-lg font-semibold tracking-tight ${growthColour}`}>
            {euroSigned(point.net)}
          </span>
        </div>
      </div>
      {point.low !== null && point.low.amount < 0 && (
        <p
          className="text-bad flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-[13px] leading-snug"
          style={{ background: "color-mix(in oklab, currentColor 11%, transparent)" }}
        >
          <i aria-hidden className="mt-1.5 block size-2 flex-none rounded-full bg-current" />
          <span className="text-ink">
            {t.ui.chart.lowest(euro(point.low.amount), dayLabel(point.low.date))}
          </span>
        </p>
      )}
      <div id={panel}>
        {open && (
          <PartsList
            key={open}
            title={open === "income" ? t.ui.chart.income : t.ui.chart.expenses}
            count={
              open === "income"
                ? t.ui.chart.parts.incomeCount(point.incomeParts.lines.length)
                : t.ui.chart.parts.expenseCount(point.expenseParts.lines.length)
            }
            empty={open === "income" ? t.ui.chart.parts.noIncome : t.ui.chart.parts.noExpenses}
            parts={open === "income" ? point.incomeParts : point.expenseParts}
          />
        )}
      </div>
    </div>
  );
}

function PartsList({
  title,
  count,
  empty,
  parts,
}: {
  title: string;
  count: string;
  empty: string;
  parts: MonthParts;
}) {
  const { locale, t } = useI18n();
  const { euro } = formatter(locale);
  return (
    <section aria-label={title} className="bg-soft rounded-2xl px-4 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="font-semibold">{title}</h4>
        <span className="text-ink-muted text-[13px]">{count}</span>
      </div>
      {parts.lines.length === 0 ? (
        <p className="text-ink-muted mt-2 text-[15px]">{empty}</p>
      ) : (
        <ul className="divide-hair divide-y">
          {parts.lines.map((line) => (
            <li key={line.key} className="grid gap-1 py-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span
                    aria-hidden
                    className="mr-2 inline-block size-2.5 rounded-full align-middle"
                    style={{ background: `var(--chart-${line.tone})` }}
                  />
                  {line.label}
                  {line.count && (
                    <span className="text-ink-muted ml-1.5 text-[13px]">{line.count}</span>
                  )}
                </span>
                <span className="num font-semibold">{euro(line.amount)}</span>
              </div>
              <div aria-hidden className="bg-track h-[7px] overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(line.share * 100)}%`,
                    background: `var(--chart-${line.tone})`,
                  }}
                />
              </div>
              <div className="text-ink-muted flex items-baseline justify-between gap-3 text-[13px]">
                <span className="min-w-0">{line.sub}</span>
                {line.tag && <span className="shrink-0">{line.tag}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="border-ink mt-1 flex items-baseline justify-between gap-3 border-t pt-2 font-semibold">
        <span>{t.ui.chart.parts.total}</span>
        <span className="num">{euro(parts.total)}</span>
      </div>
      {parts.note && <p className="text-ink-muted mt-2 text-[13px]">{parts.note}</p>}
    </section>
  );
}
