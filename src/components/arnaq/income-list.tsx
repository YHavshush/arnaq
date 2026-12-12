import Link from "next/link";
import { getI18n } from "@/i18n/server";
import { formatter } from "@/lib/view/format";
import type { IncomeRow } from "@/lib/view/overzicht";
import { CategoryIcon } from "./category-icon";

const ROW = "grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3";

/**
 * Money in this month: what has arrived and what is still expected. A row with a category opens that category's
 * transactions for the month, like a row of "Where it went".
 */
export async function IncomeList({ rows, month }: { rows: IncomeRow[]; month: string }) {
  const { locale, t } = await getI18n();
  const { euro, dayLabel } = formatter(locale);
  const o = t.ui.overview;
  return (
    <ul className="glass divide-hair divide-y overflow-hidden">
      {rows.map((r) => {
        const inner = (
          <>
            <CategoryIcon name={r.category} />
            <div className="min-w-0">
              <div className="truncate text-base leading-tight font-semibold">{r.name}</div>
              <div className="text-ink-muted mt-0.5 text-[13px]">
                {r.date === null
                  ? ""
                  : r.status === "received"
                    ? o.incomeReceived(dayLabel(r.date))
                    : o.incomeExpected(dayLabel(r.date))}
              </div>
            </div>
            <div className="num flex items-center gap-2 text-right text-base font-semibold tracking-tight">
              {r.status === "missing" ? (
                <span className="bg-bad/12 text-bad rounded-full px-2 py-0.5 text-[12px] font-semibold">
                  {o.incomeMissing}
                </span>
              ) : (
                euro(r.amount)
              )}
            </div>
          </>
        );
        return (
          <li key={r.key}>
            {r.categoryId === null ? (
              <div className={ROW}>{inner}</div>
            ) : (
              <Link
                href={`/category/${r.categoryId}?month=${month}`}
                className={`${ROW} active:bg-black/5`}
              >
                {inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
