"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { api } from "@/lib/client/api";
import { isReversal } from "@/lib/smart/reversal";
import { useI18n } from "@/i18n/client";
import { categoryLabel, categoryLook } from "@/lib/view/categories";
import { formatter } from "@/lib/view/format";
import { SWIPE_THRESHOLD, dragPosition, orderCards, swipeOutcome } from "@/lib/view/swipe";
import { CategoryIcon } from "./category-icon";
import { CategorySheet, type PickerCategory } from "./category-picker";
import { useToast } from "./toast";
import { ErrorLine, Switch } from "./form";

interface Item {
  id: number;
  date: string;
  amount: number;
  counterparty: string | null;
  description: string | null;
  reason: "uncategorised" | "foreign-currency";
  currency: string;
  /** A category worth offering ("Probably X?"). */
  suggestedCategoryId: number | null;
}
type Cat = PickerCategory;

const chipClass =
  "inline-flex min-h-11 items-center rounded-full px-4 text-[14px] font-semibold transition-transform active:scale-[.97] disabled:opacity-50";
/** Each category button wears its own colour, the same as its icon. */
const chipStyle = (name: string | null) => {
  const { chip } = categoryLook(name);
  return { background: `var(--chip-${chip})`, color: `var(--chip-${chip}-ink)` };
};

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Transactions that need a category. The usual ones are one tap away, "Other…" opens the full list.
 * Choosing saves at once; "remember" teaches arnaq the shop (and, for a transfer between the
 * person's own accounts, the direction).
 */
export function ReviewList({
  items,
  categories,
  special,
  quick,
  total,
}: {
  total: number;
  items: Item[];
  categories: Cat[];
  special: Cat[];
  quick: { expense: number[]; income: number[] };
}) {
  const router = useRouter();
  const { locale, t: msg } = useI18n();
  const { dayLabel, euroExact } = formatter(locale);
  const [busy, startTransition] = useTransition();
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sheetFor, setSheetFor] = useState<Item | null>(null);
  const { toast } = useToast();
  // One card at a time: drag it right to accept arnaq's suggestion, left to leave it for later.
  const [later, setLater] = useState<number[]>([]);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<"left" | "right" | null>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef<number | null>(null);

  async function choose(item: Item, categoryId: number) {
    if (!categoryId || sending) return;
    setSheetFor(null);
    setSending(true);
    setError(null);
    const res = await api("PUT", `/api/transactions/${item.id}/category`, {
      categoryId,
      learn: remember && !!(item.counterparty || item.description),
    });
    setSending(false);
    if (!res.ok) return setError(res.error);
    toast(msg.ui.upload.toast.sorted);
    startTransition(() => router.refresh());
  }

  const byId = new Map(categories.map((c) => [c.id, c]));
  const nameOf = (t: Item) => t.counterparty ?? t.description ?? msg.ui.upload.review.transaction;
  const chipsFor = (t: Item) =>
    // Money coming back from a payment (a bounced direct debit, a refund) belongs with the expense it reverses.
    (t.amount > 0 && !isReversal(t.description) ? quick.income : quick.expense)
      .filter((id) => id !== t.suggestedCategoryId)
      .map((id) => byId.get(id))
      .filter((c): c is Cat => c !== undefined);

  const top = orderCards(items, later)[0];
  const topHasSuggestion =
    top !== undefined && top.suggestedCategoryId !== null && byId.has(top.suggestedCategoryId);

  return (
    <div className="grid gap-3">
      <div className="glass flex min-h-14 items-center justify-between gap-3 px-4 py-2.5">
        <span className="text-[15px]">{msg.ui.upload.review.remember}</span>
        <Switch checked={remember} onChange={setRemember} />
      </div>
      <div className="flex items-center justify-between px-2 text-[14px]">
        <span className="text-ink-muted num">{msg.ui.upload.review.left(total)}</span>
        <span className="text-ink-muted">
          {topHasSuggestion ? msg.ui.upload.review.swipeHint : msg.ui.upload.review.swipeHintLater}
        </span>
      </div>
      <div className="relative pb-1">
        {(() => {
          const ordered = orderCards(items, later);
          const t = ordered[0];
          if (!t) return null;
          const sugg = t.suggestedCategoryId !== null ? byId.get(t.suggestedCategoryId) : undefined;
          const canLater = ordered.length > 1;
          const act = (dir: "left" | "right") => {
            if (sending) return;
            setLeaving(dir);
            window.setTimeout(
              () => {
                setLeaving(null);
                setDx(0);
                if (dir === "left") setLater((l) => [...l.filter((id) => id !== t.id), t.id]);
                else if (sugg) void choose(t, sugg.id);
              },
              reduceMotion() ? 0 : 180,
            );
          };
          const x = leaving === "left" ? -420 : leaving === "right" ? 420 : dx;
          return (
            <div
              key={t.id}
              role="group"
              aria-label={nameOf(t)}
              className="glass relative touch-pan-y px-5 py-6 select-none"
              style={{
                transform: `translateX(${x}px) rotate(${x / 18}deg)`,
                transition: dragging || reduceMotion() ? "none" : "transform 180ms ease-out",
              }}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                start.current = e.clientX;
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (start.current !== null) setDx(dragPosition(e.clientX - start.current, !!sugg));
              }}
              onPointerUp={() => {
                if (start.current === null) return;
                start.current = null;
                setDragging(false);
                const outcome = swipeOutcome(dx, !!sugg);
                if (outcome === "accept") act("right");
                else if (outcome === "later" && canLater) act("left");
                else setDx(0);
              }}
              onPointerCancel={() => {
                start.current = null;
                setDragging(false);
                setDx(0);
              }}
            >
              {sugg && (
                <span
                  aria-hidden
                  className="text-good border-good absolute top-4 left-4 rounded-full border-2 px-3 py-0.5 text-[13px] font-bold"
                  style={{ opacity: Math.min(Math.max(dx / SWIPE_THRESHOLD, 0), 1) }}
                >
                  {categoryLabel(sugg.name, locale)}
                </span>
              )}
              <span
                aria-hidden
                className="text-ink-muted border-hair absolute top-4 right-4 rounded-full border-2 px-3 py-0.5 text-[13px] font-bold"
                style={{ opacity: Math.min(Math.max(-dx / SWIPE_THRESHOLD, 0), 1) }}
              >
                {msg.ui.upload.review.later}
              </span>
              <div className="mt-6 grid justify-items-center gap-1 text-center">
                <CategoryIcon name={null} />
                <div className="mt-2 text-xl font-semibold">
                  {t.counterparty || t.description || msg.ui.common.unknown}
                </div>
                <div className="num text-3xl font-semibold tracking-tight">
                  {euroExact(t.amount)}
                </div>
                <div className="text-ink-muted text-[14px]">
                  {dayLabel(t.date)}
                  {t.reason === "foreign-currency"
                    ? `, ${msg.ui.upload.review.inCurrency(t.currency)}`
                    : ""}
                </div>
              </div>
              {sugg ? (
                <p className="text-ink-muted mt-4 text-center text-[14px]">
                  {msg.ui.upload.review.probably(categoryLabel(sugg.name, locale))}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {chipsFor(t).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={busy || sending}
                    className={chipClass}
                    style={chipStyle(c.name)}
                    onClick={() => choose(t, c.id)}
                  >
                    {categoryLabel(c.name, locale)}
                  </button>
                ))}
                {special.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    disabled={busy || sending}
                    className={chipClass}
                    style={chipStyle(c.name)}
                    onClick={() => choose(t, c.id)}
                  >
                    {categoryLabel(c.name, locale)}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={busy || sending}
                  className={`${chipClass} bg-soft text-ink`}
                  aria-label={msg.ui.upload.review.category(nameOf(t))}
                  onClick={() => setSheetFor(t)}
                >
                  {msg.ui.upload.review.other}
                </button>
              </div>
              <div className="mt-5 flex items-center justify-between">
                {canLater ? (
                  <button
                    type="button"
                    className="tap text-ink-muted text-[15px] font-semibold"
                    onClick={() => act("left")}
                  >
                    {msg.ui.upload.review.later}
                  </button>
                ) : (
                  <span />
                )}
                {sugg && (
                  <button
                    type="button"
                    disabled={busy || sending}
                    onClick={() => act("right")}
                    className="bg-action text-action-ink inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold"
                  >
                    {msg.ui.upload.review.yes}
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
      {error && (
        <div className="px-4 pb-3">
          <ErrorLine message={error} />
        </div>
      )}
      <CategorySheet
        open={sheetFor !== null}
        title={sheetFor ? msg.ui.upload.review.pickTitle(nameOf(sheetFor)) : ""}
        categories={categories}
        special={special}
        direction={sheetFor && sheetFor.amount > 0 ? "in" : "out"}
        onPick={(id) => sheetFor && choose(sheetFor, id)}
        onClose={() => setSheetFor(null)}
      />
    </div>
  );
}
