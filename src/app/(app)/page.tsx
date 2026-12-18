import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { pageDb } from "@/lib/auth/request";
import { AttentionList } from "@/components/arnaq/attention-list";
import { Hero } from "@/components/arnaq/hero";
import { IncomeList } from "@/components/arnaq/income-list";
import { MoodSetter } from "@/components/arnaq/mood";
import { SavingsBalanceCard } from "@/components/arnaq/savings-balance";
import { SavingsProgress } from "@/components/arnaq/savings-progress";
import { PaceCard } from "@/components/arnaq/pace-card";
import { LoadSampleButton } from "@/components/arnaq/sample";
import { PageHeader, Section } from "@/components/arnaq/page-header";
import { Row } from "@/components/arnaq/row";
import { EmptyState, HeroSkeleton } from "@/components/arnaq/states";
import { UpcomingList } from "@/components/arnaq/upcoming-list";
import { getI18n } from "@/i18n/server";
import type { Messages } from "@/i18n/messages";
import type { Locale } from "@/i18n/config";
import { requestTime, todayIso } from "@/lib/api";
import { categoryLabel } from "@/lib/view/categories";
import { formatter } from "@/lib/view/format";
import { canLoadSample } from "@/lib/sample/sample";
import { savingsPrompt } from "@/lib/savings/balance";
import { isSetupDone } from "@/lib/setup/state";
import { getSavingsSummary } from "@/lib/savings/summary";
import { loadOverzicht, parseMonth } from "@/lib/view/load";
import type { OverzichtRow } from "@/lib/view/overzicht";

export default function Overview({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<HeroSkeleton screen="overview" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

function SavingsRow({
  row,
  t,
  locale,
}: {
  row: NonNullable<Awaited<ReturnType<typeof loadOverzicht>>["savingsRow"]>;
  t: Messages;
  locale: Locale;
}) {
  const { euroExact, euroSigned } = formatter(locale);
  const s = t.ui.overview.savingsRow;
  // Like the other rows: what went in this month, and how far that has got you (the goal, else the total saved).
  // With a goal, the savings card next to this list shows the progress, so the row only says this month's part.
  const base =
    row.goal !== null && row.goal > 0
      ? null
      : row.goal !== null
        ? s.goalOf(euroExact(row.forGoal), euroExact(row.goal))
        : s.savedTotal(euroExact(row.saved));
  const kind = row.thisMonth > 0 ? "put" : row.thisMonth < 0 ? "taken" : "none";
  return (
    <Row
      icon="Spaarrekening"
      name={s.name}
      amount={row.thisMonth < 0 ? euroSigned(row.thisMonth) : euroExact(row.thisMonth)}
      amountSub={s.sub(kind, base)}
    />
  );
}

function rowProps(r: OverzichtRow, t: Messages, locale: Locale, month: string) {
  const { euro, dayLabel } = formatter(locale);
  const o = t.ui.overview;
  const onlyPlanned = r.actual === 0 && r.planned > 0;
  const uncategorised = r.categoryId === null;
  const total = r.actual + r.planned;
  const over = r.budget !== null && total > r.budget;
  return {
    href: uncategorised ? "/upload#sort" : `/category/${r.categoryId}?month=${month}`,
    icon: uncategorised ? null : r.name,
    name: uncategorised ? r.name : categoryLabel(r.name, locale),
    tag: r.fixed ? o.tagFixed : undefined,
    amount: euro(onlyPlanned ? r.planned : r.actual),
    amountSub: onlyPlanned ? (
      o.subDue(dayLabel(r.nextDate!))
    ) : over ? (
      <span className="text-bad">{o.subOver(euro(total - r.budget!))}</span>
    ) : r.budget !== null ? (
      o.subOf(euro(r.budget))
    ) : undefined,
    bar:
      r.budget !== null && r.budget > 0
        ? { filled: r.actual / r.budget, planned: r.planned / r.budget, state: r.state }
        : undefined,
  };
}

async function Content({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  await requestTime();
  // A new account starts with the first-run setup (/setup) before it sees an empty Today.
  if (!(await pageDb((db) => isSetupDone(db)))) redirect("/setup");
  const { locale, t } = await getI18n();
  const f = formatter(locale);
  const today = todayIso();
  const month = parseMonth((await searchParams).month, today.slice(0, 7));
  const isCurrentMonth = month === today.slice(0, 7);
  // One database session for the whole page: every question in it is a round trip, and the savings summary is
  // shared with loadOverzicht (read once, see read-cache.ts).
  const { o, offerSample, savings } = await pageDb(async (db) => {
    const o = await loadOverzicht(db, month, today, locale);
    return {
      o,
      offerSample: !o.hasActivity && (await canLoadSample(db)),
      savings: o.hasActivity && isCurrentMonth ? await getSavingsSummary(db, { today }) : null,
    };
  });
  const step = {
    prev: `/?month=${o.prev}`,
    next: `/?month=${o.next}`,
    prevLabel: t.ui.step.to(f.monthName(o.prev)),
    nextLabel: t.ui.step.to(f.monthName(o.next)),
  };

  if (!o.hasActivity)
    return (
      <>
        <MoodSetter mood="neutral" />
        <PageHeader title={t.ui.overview.title} sub={f.monthName(month)} step={step} />
        <EmptyState
          title={t.ui.overview.emptyTitle(f.monthName(month))}
          action={{ href: "/upload", label: t.ui.common.uploadStatement }}
          extra={offerSample ? <LoadSampleButton /> : undefined}
        >
          {t.ui.overview.emptyBody}
        </EmptyState>
      </>
    );

  // Asked on the current month only: once for the savings balance, then now and then whether it still matches.
  const prompt = savings ? savingsPrompt(savings, today) : null;
  const shown = o.rows.slice(0, 5);
  const rest = o.rows.slice(5);
  return (
    <div className="fade-in">
      <MoodSetter mood={o.mood} />
      <PageHeader title={t.ui.overview.title} sub={f.monthName(month)} step={step} />
      <Hero
        tone={o.tone}
        value={o.usedSpent ?? (o.spent > 0 ? 1 : 0)}
        ahead={o.used !== null && o.usedSpent !== null ? o.used - o.usedSpent : 0}
        ringLabel={
          o.used === null
            ? t.ui.overview.ringNoBudget
            : o.basis === "income"
              ? t.ui.overview.ringIncomeUsed(Math.round(o.used * 100))
              : t.ui.overview.ringUsed(Math.round(o.used * 100))
        }
        centre={o.free === null ? f.euro(o.spent) : f.euro(Math.abs(o.free))}
        caption={
          o.free === null
            ? t.ui.overview.captionSpent
            : o.basis === "income"
              ? o.free < 0
                ? t.ui.overview.captionOverIncome
                : t.ui.overview.captionFreeIncome
              : o.free < 0
                ? t.ui.overview.captionOver
                : t.ui.overview.captionFree
        }
        sentence={o.sentence}
        detail={o.detail}
        facts={o.facts}
        action={
          o.basis === "budget" ? undefined : (
            <>
              <span className="text-ink-muted">{t.ui.overview.noTotalBudget}</span>{" "}
              <Link href={`/budget?month=${month}`} className="tap text-accent font-semibold">
                {t.ui.overview.setTotalBudget}
              </Link>
            </>
          )
        }
      />
      <AttentionList items={o.attention} />

      <div className="@min-[900px]/app:grid @min-[900px]/app:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] @min-[900px]/app:items-start @min-[900px]/app:gap-8">
        <div className="min-w-0">
          {o.pace && (
            <Section title={t.ui.overview.paceTitle} aside={t.ui.overview.paceAside}>
              <PaceCard pace={o.pace} month={month} />
            </Section>
          )}
          {prompt && <SavingsBalanceCard prompt={prompt} />}
          <Section
            title={t.ui.overview.whereTitle}
            aside={
              <span className="flex items-baseline gap-3">
                {o.budget !== null && (
                  <span className="num hidden @min-[560px]/app:inline">
                    {t.ui.overview.whereTotal(
                      f.euro(o.budgetSpent),
                      o.planned > 0 ? f.euro(o.planned) : null,
                      f.euro(o.budget),
                    )}
                  </span>
                )}
                <Link href={`/budget?month=${month}`} className="tap text-accent font-semibold">
                  {t.ui.overview.setBudget}
                </Link>
              </span>
            }
          >
            {o.rows.length === 0 ? (
              <p className="glass text-ink-muted px-4 py-6 text-center text-[15px]">
                {t.ui.overview.noExpenses}
              </p>
            ) : (
              <div className="glass overflow-hidden">
                <ul className="divide-hair divide-y">
                  {o.savingsRow && <SavingsRow row={o.savingsRow} t={t} locale={locale} />}
                  {shown.map((r) => (
                    <Row key={r.categoryId ?? "none"} {...rowProps(r, t, locale, month)} />
                  ))}
                </ul>
                {rest.length > 0 && (
                  <details className="border-hair group border-t">
                    <summary className="text-accent min-h-11 cursor-pointer list-none px-4 py-3 text-center text-[15px] font-semibold group-open:hidden">
                      {t.ui.overview.allCategories(o.rows.length)}
                    </summary>
                    <ul className="divide-hair divide-y">
                      {rest.map((r) => (
                        <Row key={r.categoryId ?? "none"} {...rowProps(r, t, locale, month)} />
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            )}
          </Section>
        </div>

        <div className="min-w-0">
          {o.savingsRow && o.savingsRow.goal !== null && o.savingsRow.goal > 0 && (
            <Section title={t.ui.overview.savingsRow.name}>
              <SavingsProgress
                label={t.ui.settings.savings.title}
                word={
                  o.savingsRow.forGoal >= o.savingsRow.goal
                    ? t.view.overzicht.tiles.sparen.wordReached
                    : t.view.overzicht.tiles.sparen.wordUnderway
                }
                sub={t.view.overzicht.tiles.sparen.subOf(
                  f.euro(o.savingsRow.forGoal),
                  f.euro(o.savingsRow.goal),
                )}
                saved={o.savingsRow.forGoal}
                target={o.savingsRow.goal}
                tone={o.savingsRow.forGoal >= o.savingsRow.goal ? "good" : "accent"}
              />
            </Section>
          )}
          {o.income.length > 0 && (
            <Section
              title={t.ui.overview.incomeTitle}
              aside={t.ui.overview.incomeAside(f.euro(o.incomeReceived))}
            >
              <IncomeList rows={o.income} month={month} />
            </Section>
          )}
          {o.upcoming.length > 0 && (
            <Section
              title={t.ui.overview.upcomingTitle}
              aside={
                <Link href="/fixed-costs" className="tap text-accent font-semibold">
                  {t.ui.overview.upcomingAll}
                </Link>
              }
            >
              <UpcomingList rows={o.upcoming} />
            </Section>
          )}
        </div>
      </div>

      <p className="text-ink-muted mt-8 px-1 text-[13px]">
        {t.ui.overview.footnote(o.transactionCount)}
      </p>
    </div>
  );
}
