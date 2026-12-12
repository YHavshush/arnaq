import { and, eq, gte, lte } from "drizzle-orm";
import { schema, type Db } from "@/db";
import { addDays, daysBetween } from "@/lib/recurring/dates";
import type { ParsedRow } from "./types";

/** A transaction the bank dates a day or two differently in another file (started versus settled) is still the same. */
const DATE_SLACK_DAYS = 3;

export interface ExistingRow {
  date: string;
  amount: number;
  balanceAfter: number | null;
  counterparty: string | null;
  /** Fetched by the bank link (true) or read from a file (false); unknown when left out. */
  bankLink?: boolean;
}

const nameOf = (s: string | null) => (s ?? "").toLowerCase().replace(/\s+/g, " ").trim();

/** The same row seen by another source (a statement file and the bank link) is dated up to this many days apart. */
const FUZZY_SLACK_DAYS = 2;
/** A word this short says nothing about who was paid ("bck", "ccv", "mol", "nl"). */
const MIN_WORD = 4;
/** Words banks put in front of the real name; they are not the shop. */
const FILLER = new Set(["payment", "from", "betaling", "van", "naar", "refund", "supermarkt"]);

const wordsOf = (s: string | null): string[] =>
  (s ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= MIN_WORD && !FILLER.has(w));

/**
 * Could two descriptions be the same shop written differently? ("Dirk" and "Dirk Vdbroek3190", "passasports.nl" and
 * "Mol*passasports.nl", "Jumbo Supermarkt" and "Bck*jumbo Buitenvelder".) They are when they share a meaningful word, or
 * when one of them says nothing at all (the bank link left the name out).
 */
export function sameShop(a: string | null, b: string | null): boolean {
  const x = wordsOf(a);
  const y = wordsOf(b);
  if (!nameOf(a) || !nameOf(b)) return true;
  if (x.length === 0 || y.length === 0) return nameOf(a) === nameOf(b);
  return x.some((w) => y.some((v) => v === w || v.includes(w) || w.includes(v)));
}

/**
 * Which of the incoming rows are money the database already holds, whatever file they came from.
 * A transaction is the same when its amount and the balance after it are the same (the running balance makes
 * that nearly unique) and its date is within a few days; when a balance is missing, when the date, amount and
 * shop name are the same. Each stored row absorbs at most one incoming row, so two identical coffees stay two.
 * Returns the positions (in `incoming`) of the rows that are already there.
 */
export function matchExisting(
  existing: ExistingRow[],
  incoming: ParsedRow[],
  opts: { bankLink?: boolean } = {},
): Set<number> {
  const byAmount = new Map<number, { row: ExistingRow; used: boolean }[]>();
  for (const row of existing) {
    const list = byAmount.get(row.amount) ?? [];
    list.push({ row, used: false });
    byAmount.set(row.amount, list);
  }
  const duplicates = new Set<number>();
  // Strict rules first, so a loose match never takes the stored row that a strict one would have found.
  incoming.forEach((r, i) => {
    const candidates = byAmount.get(r.amount);
    if (!candidates) return;
    const name = nameOf(r.counterparty ?? r.description);
    const hit =
      (r.balanceAfter != null
        ? candidates.find(
            (c) =>
              !c.used &&
              c.row.balanceAfter === r.balanceAfter &&
              Math.abs(daysBetween(c.row.date, r.date)) <= DATE_SLACK_DAYS,
          )
        : undefined) ??
      candidates.find(
        (c) =>
          !c.used &&
          c.row.date === r.date &&
          nameOf(c.row.counterparty) === name &&
          (r.balanceAfter == null || c.row.balanceAfter == null),
      );
    if (hit) {
      hit.used = true;
      duplicates.add(i);
    }
  });
  // Then the same payment read by another source: the amount, a date within a day or two, a name that could be the
  // same shop, and no balance on one side or the other that says they differ. The closest date wins; each stored row
  // still absorbs only one incoming row.
  incoming.forEach((r, i) => {
    if (duplicates.has(i)) return;
    const candidates = byAmount.get(r.amount);
    if (!candidates) return;
    let best: { row: ExistingRow; used: boolean } | null = null;
    let bestGap = Infinity;
    for (const c of candidates) {
      if (c.used) continue;
      // The loose rule is for the same payment seen by two sources. Two purchases of the same size at the same shop
      // within a day or two, read by the same source, are two purchases.
      if (opts.bankLink !== undefined && c.row.bankLink === opts.bankLink) continue;
      if (
        c.row.balanceAfter != null &&
        r.balanceAfter != null &&
        c.row.balanceAfter !== r.balanceAfter
      )
        continue;
      const gap = Math.abs(daysBetween(c.row.date, r.date));
      if (gap > FUZZY_SLACK_DAYS || gap >= bestGap) continue;
      if (!sameShop(c.row.counterparty, r.counterparty ?? r.description)) continue;
      best = c;
      bestGap = gap;
    }
    if (best) {
      best.used = true;
      duplicates.add(i);
    }
  });
  return duplicates;
}

/** The incoming rows (by position) that this account already holds. */
export async function findExistingDuplicates(
  db: Db,
  accountId: number,
  incoming: ParsedRow[],
  opts: { bankLink?: boolean } = {},
): Promise<Set<number>> {
  if (incoming.length === 0) return new Set();
  const dates = incoming.map((r) => r.date).sort();
  const stored = await db
    .select({
      date: schema.transactions.date,
      amount: schema.transactions.amount,
      balanceAfter: schema.transactions.balanceAfter,
      counterparty: schema.transactions.counterparty,
      filename: schema.imports.filename,
    })
    .from(schema.transactions)
    .leftJoin(schema.imports, eq(schema.imports.id, schema.transactions.importId))
    .where(
      and(
        eq(schema.transactions.accountId, accountId),
        gte(schema.transactions.date, addDays(dates[0], -DATE_SLACK_DAYS)),
        lte(schema.transactions.date, addDays(dates[dates.length - 1], DATE_SLACK_DAYS)),
      ),
    );
  return matchExisting(
    stored.map(({ filename, ...row }) => ({
      ...row,
      bankLink: /Enable Banking/.test(filename ?? ""),
    })),
    incoming,
    opts,
  );
}
