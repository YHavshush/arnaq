"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/i18n/client";
import { api } from "@/lib/client/api";
import { useToast } from "./toast";

const base =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold disabled:opacity-60";

/** The two answers to "this fixed item was paid with another amount": use it from now on, or only this once. */
export function AmountChoice({ itemId, transactionId }: { itemId: number; transactionId: number }) {
  const router = useRouter();
  const { t } = useI18n();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function send(action: "update" | "once") {
    setBusy(true);
    setError(null);
    const res = await api("POST", "/api/recurring/amount-change", {
      itemId,
      transactionId,
      action,
    });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    if (action === "update") toast(t.ui.overview.amountUpdated);
    startTransition(() => router.refresh());
  }

  return (
    <div className="col-span-2 col-start-2 flex flex-wrap gap-2 pt-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => void send("update")}
        className={`${base} bg-action text-action-ink`}
      >
        {t.ui.overview.amountUpdate}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => void send("once")}
        className={`${base} bg-soft text-accent`}
      >
        {t.ui.overview.amountOnce}
      </button>
      {error && (
        <p role="alert" className="text-ink-muted w-full text-[13px]">
          {error}
        </p>
      )}
    </div>
  );
}
