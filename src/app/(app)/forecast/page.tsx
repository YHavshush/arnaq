import { HowItWorks } from "@/components/arnaq/settings-list";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { pageDb } from "@/lib/auth/request";
import { BtwCard } from "@/components/arnaq/btw-card";
import { IncomeTaxCard } from "@/components/arnaq/income-tax-card";
import { IncomeTaxPayments } from "@/components/arnaq/income-tax-payments";
import { getTaxOfficePayments } from "@/lib/income-tax/payments";
import { potByYear } from "@/lib/income-tax/pot";
import { HorizonNav } from "@/components/arnaq/horizon-nav";
import { AheadTop } from "@/components/arnaq/ahead-top";
import { WorthLegend } from "@/components/arnaq/worth-legend";
import { MonthList } from "@/components/arnaq/month-list";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader, Section } from "@/components/arnaq/page-header";
import { PrognoseChart } from "@/components/arnaq/prognose-chart";
import { EmptyState, HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime, todayIso } from "@/lib/api";
import { getBtwSummary } from "@/lib/btw/summary";
import { formatter } from "@/lib/view/format";
import { HORIZONS, loadNetWorth, loadPrognose, parseHorizon } from "@/lib/view/load";
import { netWorthParts } from "@/lib/view/net-worth-parts";
import { worthRing } from "@/lib/view/worth-ring";

export default function ForecastPage({ searchParams }: PageProps<"/forecast">) {
  return (
    <Suspense fallback={<HeroSkeleton screen="forecast" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/forecast">, "searchParams">) {
  await requestTime();
  const { locale, t } = await getI18n();
  const f = formatter(locale);
  const today = todayIso();
  const query = await searchParams;
  const months = parseHorizon(query.months);
  const { p, btw, worth, taxPayments } = await pageDb(async (db) => {
    // Asked at once: each is a round trip on the hosted database, and repeated reads are answered once.
    const [worth, p, btw] = await Promise.all([
      loadNetWorth(db, today),
      // One way of working it out: the budget where you set one (carried forward), your average for the rest.
      loadPrognose(db, today, months, locale, "budget"),
      getBtwSummary(db, { today }),
    ]);
    return {
      p,
      btw,
      worth,
      // The payments to the tax office a year card offers to pick as income tax: from the oldest open year on.
      taxPayments:
        worth.incomeTaxYears.length > 0
          ? await getTaxOfficePayments(db, { from: `${worth.incomeTaxYears[0].year}-01-01` })
          : [],
    };
  });
  const potByTaxYear = potByYear(worth.incomeTaxPot.pot, worth.incomeTaxYears);
  // The ring shows the money there is, one arc per account. The BTW (what is set aside minus what is still owed) takes
  // money off, so it has no arc: it is listed under the ring, and the number in the middle already includes it.
  const parts = [
    ...netWorthParts(worth, t.ui.netWorth.savingsName),
    ...(worth.btw.net !== 0
      ? [
          {
            key: "btw",
            name: worth.btw.net < 0 ? t.ui.netWorth.btwOwed : t.ui.netWorth.btwSpare,
            amount: worth.btw.net,
            share: 0,
          },
        ]
      : []),
    // The income tax the same way: listed under the ring, already in the number in the middle.
    ...(worth.incomeTax.net !== 0
      ? [
          {
            key: "incomeTax",
            name:
              worth.incomeTax.net < 0 ? t.ui.netWorth.incomeTaxOwed : t.ui.netWorth.incomeTaxSpare,
            amount: worth.incomeTax.net,
            share: 0,
          },
        ]
      : []),
  ];
  const ring = worthRing(parts);
  // Net worth now in the ring needs balances and income; without them the ring keeps showing the forecast.
  const nowRing =
    worth.hasAny && !p.incomeMissing && p.netWorth !== null && p.runwaySentence !== null;
  const ringLabel = t.ui.netWorth.ringLabel(
    f.euro(worth.total),
    ring.legend.map((e) => `${e.name} ${f.euro(e.amount)}`).join(", "),
  );

  if (!p.hasForecast)
    return (
      <>
        <MoodSetter mood="neutral" />
        <PageHeader title={t.ui.forecast.title} sub={t.ui.forecast.subEmpty} />
        <EmptyState
          title={t.ui.forecast.emptyTitle}
          action={{ href: "/upload", label: t.ui.common.uploadStatement }}
        >
          {t.ui.forecast.emptyBody}
        </EmptyState>
      </>
    );

  return (
    <div className="fade-in">
      <MoodSetter mood={p.mood} />
      <PageHeader title={t.ui.forecast.title} sub={t.ui.forecast.subRange(months)} />
      <AheadTop
        tone={p.tone}
        value={p.share}
        ringLabel={nowRing ? ringLabel : t.ui.forecast.ring(p.inThePlus, p.ahead)}
        amount={
          nowRing
            ? f.euro(worth.total)
            : p.netWorth && !p.incomeMissing
              ? f.euro(p.netWorth.end)
              : f.euroSigned(p.growth)
        }
        amountBad={nowRing ? worth.total < 0 : p.netWorth !== null && p.netWorth.end < 0}
        caption={
          nowRing
            ? t.ui.netWorth.nowCaption
            : p.incomeMissing
              ? t.ui.forecast.captionSpend(p.points.at(-1)?.label ?? "")
              : p.netWorth
                ? t.ui.forecast.captionWorth(p.points.at(-1)?.label ?? "")
                : p.growth < 0
                  ? t.ui.forecast.captionLess(p.points.at(-1)?.label ?? "")
                  : t.ui.forecast.caption(p.points.at(-1)?.label ?? "")
        }
        split={
          nowRing
            ? {
                segments: ring.segments,
              }
            : undefined
        }
        pill={
          nowRing && p.netWorth
            ? {
                // Where the money ends: the number the ring used to show, now one glance away.
                text: t.ui.forecast.byMonth(
                  f.euroSigned(p.netWorth.end),
                  p.points.at(-1)?.label ?? "",
                ),
                good: p.netWorth.end >= 0,
              }
            : p.dipMonths > 0 && !p.incomeMissing
              ? { text: t.ui.forecast.dipPill(p.dipMonths), good: false }
              : p.netWorth && !p.incomeMissing
                ? {
                    // The change of the net worth line (which also takes off the BTW taken on), so the pill and the chart agree.
                    text: t.ui.forecast.growthPill(
                      f.euroSigned(p.netWorth.end - p.netWorth.start),
                      months,
                    ),
                    good: p.netWorth.end - p.netWorth.start >= 0,
                  }
                : undefined
        }
        ringNote={nowRing && p.dipMonths > 0 ? t.ui.forecast.dipPill(p.dipMonths) : undefined}
        sentence={nowRing && p.runwaySentence ? p.runwaySentence : p.sentence}
      >
        {nowRing && <WorthLegend entries={ring.legend} format={f.euro} />}
      </AheadTop>
      {p.incomeMissing && (
        <div className="pb-2">
          <Link
            href="/fixed-costs"
            className="bg-action text-action-ink inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold"
          >
            {t.ui.forecast.addIncome}
          </Link>
        </div>
      )}
      <Section
        title={p.hasBalance ? t.ui.forecast.progressWorth : t.ui.forecast.progress}
        aside={
          <span className="flex flex-wrap items-center justify-end gap-2">
            {!p.incomeMissing && (
              <Link
                href={`/plan?months=${months}`}
                aria-label={t.ui.forecast.editPlan}
                title={t.ui.forecast.editPlan}
                className="tap bg-action text-action-ink inline-flex size-9 items-center justify-center rounded-full"
              >
                <Pencil className="size-4" aria-hidden />
              </Link>
            )}
            <HorizonNav
              base="/forecast"
              horizons={HORIZONS}
              months={months}
              label={t.ui.forecast.horizon}
              className="liquid seg"
            />
          </span>
        }
      >
        {p.incomeMissing ? (
          <div className="glass p-4">
            <p className="font-semibold">{t.ui.forecast.needIncomeTitle}</p>
            <p className="text-ink-muted mt-1 text-[15px]">{t.ui.forecast.needIncomeBody}</p>
          </div>
        ) : (
          <div className="glass p-3" data-step-target>
            <PrognoseChart
              points={p.points}
              currentMonth={today.slice(0, 7)}
              balance={p.hasBalance}
            />
          </div>
        )}
        {p.lowConfidence && (
          <p className="text-ink-muted mt-3 px-2 text-sm">
            <strong className="text-ink font-semibold">{t.ui.forecast.note}</strong>{" "}
            {p.lowConfidence}
          </p>
        )}
      </Section>
      {/* The BTW and the income tax cards sit next to each other when there is room. */}
      <div className="@min-[900px]/app:grid @min-[900px]/app:grid-cols-2 @min-[900px]/app:items-start @min-[900px]/app:gap-6">
        {btw.hasData && (
          <Section title={t.ui.btw.title(btw.quarter.label.replace("-", " "))}>
            <BtwCard btw={btw} pot={worth.btwPot.pot} t={t} locale={locale} />
          </Section>
        )}
        {/* One card per open tax year: last year's bill and this year's estimate can both be here. */}
        {worth.incomeTaxYears.map((y) => (
          <Section key={y.year} title={t.ui.incomeTax.title(y.year)}>
            <IncomeTaxCard
              year={y}
              pot={potByTaxYear.get(y.year) ?? 0}
              today={today}
              t={t}
              locale={locale}
            >
              <IncomeTaxPayments
                year={y.year}
                payments={taxPayments.filter((pay) => pay.date >= `${y.year}-01-01`)}
              />
            </IncomeTaxCard>
          </Section>
        ))}
      </div>
      {!p.incomeMissing && (
        <details className="group mt-6">
          <summary className="tap text-accent cursor-pointer list-none px-1 text-[15px] font-semibold">
            {t.ui.chart.allMonths}
          </summary>
          <div className="mt-3">
            <MonthList points={p.points} />
          </div>
        </details>
      )}
      <div className="-mx-3 mt-2">
        <HowItWorks title={t.ui.chart.forecastHow}>
          {p.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </HowItWorks>
      </div>
    </div>
  );
}
