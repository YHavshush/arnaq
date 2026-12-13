"use client";

import { useId, useState } from "react";
import { useI18n } from "@/i18n/client";
import { api } from "@/lib/client/api";
import type { BtwClient } from "@/lib/btw/clients";
import {
  BTW_PAYMENT_LAGS,
  DEFAULT_BTW_POCKET_MATCH,
  MAX_BTW_CLIENTS,
  isBtwPaymentLag,
  type BtwPaymentLag,
} from "@/lib/btw/defaults";
import { BTW_VAT_PERCENTS, isBtwVatPercent, type BtwVatPercent } from "@/lib/btw/rate";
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
 * The person's BTW clients: who pays the invoices the BTW is set aside for, how long after the invoice each pays, and
 * at what rate. Add, edit and remove; removing asks first (a slide on a touch screen, a second button elsewhere).
 */
export function BtwClients({ clients }: { clients: BtwClient[] }) {
  const { t } = useI18n();
  const s = t.ui.btw.settings;
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<number | null>(null);
  const { run, pending, error } = useAction();

  async function remove(id: number) {
    if (await run(() => api("DELETE", `/api/btw/clients/${id}`), { success: s.clientRemoved })) {
      setConfirming(null);
      setEditing(null);
    }
  }

  return (
    <SettingsCard>
      {clients.length === 0 && !adding && (
        <p className="text-ink-muted px-4 py-3 text-[15px]">{s.noClients}</p>
      )}
      {clients.map((c) =>
        editing === c.id ? (
          <div key={c.id} className="grid gap-4 px-4 py-3">
            <ClientForm client={c} onDone={() => setEditing(null)} />
            {confirming === c.id ? (
              <div className="grid gap-2">
                <p className="text-[15px]">{s.removeQuestion(c.name)}</p>
                <div className="flex flex-wrap gap-2">
                  <SlideOrButton
                    label={t.ui.common.slide.remove}
                    disabled={pending}
                    onConfirm={() => void remove(c.id)}
                  >
                    <PrimaryButton
                      type="button"
                      disabled={pending}
                      onClick={() => void remove(c.id)}
                    >
                      {s.confirmRemoveClient}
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
                aria-label={s.removeClientLabel(c.name)}
                onClick={() => setConfirming(c.id)}
              >
                {s.removeClient}
              </button>
            )}
          </div>
        ) : (
          <button
            key={c.id}
            type="button"
            aria-label={s.editClientLabel(c.name)}
            onClick={() => {
              setAdding(false);
              setConfirming(null);
              setEditing(c.id);
            }}
            className="active:bg-soft flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors motion-reduce:transition-none"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] break-words">{c.name}</span>
              <span className="text-ink-muted block text-[13px]">
                {s.clientSummary(c.paymentLag, c.vatPercent)}
              </span>
            </span>
            <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-60" aria-hidden />
          </button>
        ),
      )}
      {adding ? (
        <div className="px-4 py-3">
          <ClientForm onDone={() => setAdding(false)} />
        </div>
      ) : clients.length >= MAX_BTW_CLIENTS ? (
        <p className="text-ink-muted px-4 py-3 text-[14px]">{s.clientLimit(MAX_BTW_CLIENTS)}</p>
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
          {s.addClient}
        </button>
      )}
      <HowItWorks title={s.clientsHow}>
        <p>{s.clientsIntro}</p>
      </HowItWorks>
    </SettingsCard>
  );
}

/** Add a client (no `client`) or edit one: the name on the statement, when they pay, and the rate. */
function ClientForm({ client, onDone }: { client?: BtwClient; onDone: () => void }) {
  const { t } = useI18n();
  const s = t.ui.btw.settings;
  const [name, setName] = useState(client?.name ?? "");
  const [lag, setLag] = useState<BtwPaymentLag>(client?.paymentLag ?? 0);
  const [rate, setRate] = useState<BtwVatPercent>(client?.vatPercent ?? 21);
  const { run, pending, error } = useAction();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = { name, paymentLag: lag, vatPercent: rate };
    const saved = await run(
      () =>
        client
          ? api("PATCH", `/api/btw/clients/${client.id}`, body)
          : api("POST", "/api/btw/clients", body),
      { success: client ? s.clientSaved : s.clientAdded },
    );
    if (saved) onDone();
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field label={s.nameLabel} hint={s.nameHint}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          autoComplete="off"
          className={inputClass}
        />
      </Field>
      <Field label={s.lagLabel} hint={s.lagHint(lag)}>
        <select
          value={lag}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (isBtwPaymentLag(next)) setLag(next);
          }}
          className={inputClass}
        >
          {/* Two months is not offered: the return is due a month after the quarter, so money arriving later than that
              could never count on a card in time (the data layer still accepts it, and a client that has it keeps it). */}
          {BTW_PAYMENT_LAGS.filter((l) => l <= 1 || l === lag).map((l) => (
            <option key={l} value={l}>
              {s.lagOption(l)}
            </option>
          ))}
        </select>
      </Field>
      <Field label={s.rateLabel} hint={s.rateHint(rate)}>
        <select
          value={rate}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (isBtwVatPercent(next)) setRate(next);
          }}
          className={inputClass}
        >
          {BTW_VAT_PERCENTS.map((r) => (
            <option key={r} value={r}>
              {s.rateOption(r)}
            </option>
          ))}
        </select>
      </Field>
      <ErrorLine message={error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={pending}>
          {s.saveClient}
        </PrimaryButton>
        <GhostButton type="button" onClick={onDone}>
          {t.ui.common.cancel}
        </GhostButton>
      </div>
    </form>
  );
}

/**
 * The word that marks a move to savings as BTW money, and whether the BTW pot is part of the savings account. Who the
 * clients are is BtwClients.
 */
export function BtwSettings({ pocket, potInSavings }: { pocket: string; potInSavings: boolean }) {
  const { t } = useI18n();
  const s = t.ui.btw.settings;
  const [pocketText, setPocketText] = useState(pocket);
  const [pot, setPot] = useState(potInSavings);
  const potHint = useId();
  const { run, pending, error } = useAction();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await run(() => api("PUT", "/api/btw/settings", { pocket: pocketText, potInSavings: pot }), {
      success: s.saved,
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <SettingsCard>
        <CardField>
          <Field label={s.pocketLabel}>
            <input
              value={pocketText}
              onChange={(e) => setPocketText(e.target.value)}
              placeholder={DEFAULT_BTW_POCKET_MATCH}
              maxLength={60}
              className={inputClass}
            />
          </Field>
        </CardField>
        <SwitchRow label={s.potLabel} hint={s.potShort} hintId={potHint}>
          <Switch checked={pot} onChange={setPot} describedBy={potHint} />
        </SwitchRow>
        <HowItWorks title={s.how}>
          <p>{s.intro}</p>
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
