import type { Messages } from "@/i18n/messages";
import type { Locale } from "@/i18n/config";
import { formatRatePercent } from "@/lib/income-tax/rate";
import type { IncomeTaxYearSummary } from "@/lib/income-tax/summary";
import { formatter } from "@/lib/view/format";
import { SetAsideCard } from "./set-aside-card";

/**
 * The income tax for one tax year (the BtwCard's sibling). Estimate mode: what should be set aside by now of what the
 * year is expected to come to. Known mode: the amount on the aanslag, less what was paid for it. Both show the pocket,
 * the part of the savings counted as income tax money (`pot`, "My income tax pot is part of my savings", see taxPots),
 * and what is still missing. `children` is where the payments to pick go (IncomeTaxPayments).
 */
export function IncomeTaxCard({
  year: y,
  pot = 0,
  today,
  t,
  locale,
  children,
}: {
  year: IncomeTaxYearSummary;
  pot?: number;
  /** Today (YYYY-MM-DD): while the tax year is still running, money arriving until its last day still counts. */
  today: string;
  t: Messages;
  locale: Locale;
  children?: React.ReactNode;
}) {
  const s = t.ui.incomeTax;
  const tc = t.ui.setAside;
  const { euro, dayLabel } = formatter(locale);
  // The pot only fills the gap the pocket leaves (potByYear never gives a year more than its toSetAside).
  const fromSavings = Math.min(Math.max(pot, 0), y.toSetAside);
  const covered = y.pocket + fromSavings;
  const missing = y.toSetAside - fromSavings;
  const known = y.mode === "known";
  const lastDay = `${y.year}-12-31`;
  // Like the BTW card: what has arrived so far, and until when more still counts.
  const soFar = !known && today <= lastDay;
  const until = dayLabel(lastDay);
  const lines: [string, string][] = [];
  if (known) lines.push([s.billLabel(y.year), euro(y.expected)]);
  else {
    // The expected year only adds something once it differs from what has arrived so far.
    if (soFar && y.expected !== y.soFar) lines.push([s.expected(y.year), euro(y.expected)]);
    lines.push([s.rate(formatRatePercent(y.rate, locale)), euro(y.soFar)]);
  }
  // Without an income tax pocket there is nothing to say about one.
  if (y.pocket > 0) lines.push([s.pocket, euro(y.pocket)]);
  if (fromSavings > 0) lines.push([s.fromSavings, euro(fromSavings)]);
  if (y.paid > 0) lines.push([s.paid, euro(y.paid)]);
  if (known) lines.push([s.toPay, euro(y.owed)]);
  const fill = y.owed > 0 ? Math.min(Math.max(covered, 0) / y.owed, 1) : 1;
  return (
    <SetAsideCard
      label={missing > 0 ? tc.stillToSetAside : tc.setAside}
      amount={euro(missing > 0 ? missing : covered)}
      chip={missing > 0 ? undefined : { status: "matched", label: tc.covered }}
      fill={fill}
      progress={tc.ofSetAside(euro(covered), euro(y.owed))}
      note={soFar ? tc.countsUntil(until) : undefined}
      lines={lines}
    >
      {children}
    </SetAsideCard>
  );
}
