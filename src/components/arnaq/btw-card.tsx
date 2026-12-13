import type { Messages } from "@/i18n/messages";
import type { Locale } from "@/i18n/config";
import type { BtwSummary } from "@/lib/btw/summary";
import { formatter } from "@/lib/view/format";
import { SetAsideCard } from "./set-aside-card";

/**
 * The BTW for one quarter: what to set aside, what is in the pocket, and what is still missing. `pot` is the part of the
 * savings counted as BTW money ("My BTW pot is part of my savings", see btwPot): it counts as set aside, like the pocket.
 */
export function BtwCard({
  btw: summary,
  pot = 0,
  t,
  locale,
}: {
  btw: BtwSummary;
  pot?: number;
  t: Messages;
  locale: Locale;
}) {
  const b = t.ui.btw;
  const tc = t.ui.setAside;
  const { euro, dayLabel } = formatter(locale);
  // The pot is never more than what is still to set aside (btwPot), so it only fills the gap.
  const fromSavings = summary.paid ? 0 : Math.min(Math.max(pot, 0), summary.toSetAside);
  const btw: BtwSummary = {
    ...summary,
    pocket: summary.pocket + fromSavings,
    toSetAside: summary.toSetAside - fromSavings,
  };
  const surplus = btw.pocket - btw.owed;
  // Until the quarter's receipt window has ended, more money for it can arrive: say it is what is known so far.
  const soFar = !btw.paid && !btw.complete;
  const until = dayLabel(btw.receipts.to);
  const due = dayLabel(btw.quarter.due);
  const missing = btw.toSetAside > 0;
  const fill = btw.owed > 0 ? Math.min(Math.max(btw.pocket, 0) / btw.owed, 1) : 0;
  const lines: [string, string][] = [];
  if (btw.paid && btw.fromOwnMoney > 0) lines.push([b.ownMoney, euro(btw.fromOwnMoney)]);
  if (btw.paid && btw.pocket > 0) lines.push([b.surplus, euro(btw.pocket)]);
  if (!btw.paid && surplus > 0) lines.push([b.surplus, euro(surplus)]);
  if (fromSavings > 0) lines.push([b.fromSavings, euro(fromSavings)]);
  if (!btw.paid && !missing) lines.push([b.due, due]);
  if (btw.paid)
    return (
      <SetAsideCard
        label={b.paid}
        amount={euro(btw.paid.amount)}
        chip={{ status: "matched", label: tc.paidOn(dayLabel(btw.paid.date)) }}
        lines={lines}
      />
    );
  return (
    <SetAsideCard
      label={missing ? tc.stillToSetAside : tc.setAside}
      amount={euro(missing ? btw.toSetAside : btw.pocket)}
      chip={
        missing
          ? { status: "expected", label: tc.payBy(due) }
          : { status: "matched", label: tc.covered }
      }
      fill={fill}
      progress={tc.ofSetAside(euro(btw.pocket), euro(btw.owed))}
      note={soFar ? tc.countsUntil(until) : undefined}
      lines={lines}
    />
  );
}
