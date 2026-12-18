"use client";

import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  Sparkles,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/client";
import { api, euroInputToCents } from "@/lib/client/api";
import { SETUP_RESUME_COOKIE } from "@/lib/setup/cookie";
import { formatter } from "@/lib/view/format";
import { SAMPLE_WISH_COOKIE } from "@/lib/welcome";
import { ErrorLine, Field, GhostButton, PrimaryButton, inputClass } from "./form";
import { LanguageSwitcher } from "./language-switcher";
import { WordmarkReveal } from "./motion";
import { useSaveSavingsBalance } from "./savings-balance";

type Step = "money" | "savings" | "invoices" | "client" | "done";
/** One segment of the bar per screen; a screen that is skipped (no invoices) just fills past it. */
const BAR: Record<Step, number> = { money: 0, savings: 1, invoices: 2, client: 3, done: 4 };
const SEGMENTS = 4;

const setCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=86400; samesite=lax`;
};
const clearCookie = (name: string) => {
  document.cookie = `${name}=; path=/; max-age=0`;
};

/**
 * The first-run setup, shown once to a new account: how money gets in, what the savings hold, and whether the person
 * sends invoices (turning on the BTW with a first client). Upload and bank linking are the existing screens; the
 * setup picks up at the savings question when the person comes back from them.
 */
export function Setup({
  sampleAvailable,
  resumed,
  bankFailed,
}: {
  sampleAvailable: boolean;
  resumed: boolean;
  bankFailed: boolean;
}) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const s = t.ui.setup;
  const { euroExact } = formatter(locale);
  const saveSavings = useSaveSavingsBalance();
  const [history, setHistory] = useState<Step[]>(resumed ? ["money", "savings"] : ["money"]);
  const [dir, setDir] = useState<1 | -1>(1);
  const step = history[history.length - 1];
  const [savings, setSavings] = useState<{ text: string; cents: number | null }>({
    text: "",
    cents: null,
  });
  const [zzp, setZzp] = useState(false);
  const [client, setClient] = useState("");
  const [clientAdded, setClientAdded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const main = useRef<HTMLElement>(null);

  const go = (to: Step) => {
    setError(null);
    setDir(1);
    setHistory((h) => [...h, to]);
  };
  const back = () => {
    setError(null);
    setDir(-1);
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  };
  // The next screen slides in from the side you are going to (forward from the right, back from the left).
  useEffect(() => {
    const el = main.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 36}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 380, easing: "cubic-bezier(.3,.8,.3,1)" },
    );
  }, [step, dir]);

  const leaveFor = (href: string) => {
    setCookie(SETUP_RESUME_COOKIE, "1");
    router.push(href);
  };
  async function loadSample() {
    setBusy(true);
    setError(null);
    const res = await api("POST", "/api/sample");
    setBusy(false);
    if (!res.ok) return setError(res.error);
    clearCookie(SAMPLE_WISH_COOKIE);
    go("savings");
  }
  async function submitSavings(amount: number | null) {
    if (amount === null) return setError(t.ui.settings.savings.errAmount);
    setBusy(true);
    setError(null);
    const res = await saveSavings(amount);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    go("invoices");
  }
  async function submitClient(name: string) {
    setBusy(true);
    setError(null);
    const res = await api("POST", "/api/btw/clients", { name });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setClientAdded(name);
    go("done");
  }
  async function finish() {
    setBusy(true);
    setError(null);
    const res = await api("POST", "/api/setup");
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    clearCookie(SETUP_RESUME_COOKIE);
    router.replace("/");
    router.refresh();
  }

  const row = (
    Icon: LucideIcon,
    chip: "sky" | "mint" | "lavender",
    label: string,
    value: string,
    onClick: () => void,
  ) => (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        className="active:bg-soft flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors disabled:opacity-60 motion-reduce:transition-none"
      >
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-xl"
          style={{ background: `var(--chip-${chip})`, color: `var(--chip-${chip}-ink)` }}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-semibold">{label}</span>
          <span className="text-ink-muted block text-[14px]">{value}</span>
        </span>
        <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-60" aria-hidden />
      </button>
    </li>
  );
  const heading = (sub: string, title: string, body: string) => (
    <header className="pt-2 pb-5">
      <p className="text-ink-muted mb-1 text-sm">{sub}</p>
      <h1 className="font-display text-[34px] leading-[1.1] font-medium tracking-tight text-balance">
        {title}
      </h1>
      <p className="text-ink-muted mt-2 max-w-[34ch] text-[15px]">{body}</p>
    </header>
  );

  let content: ReactNode;
  if (step === "money")
    content = (
      <>
        {heading(s.money.sub, s.money.title, s.money.body)}
        <ul className="glass divide-hair divide-y overflow-hidden">
          {row(Upload, "sky", s.money.upload.title, s.money.upload.body, () => leaveFor("/upload"))}
          {row(Landmark, "mint", s.money.link.title, s.money.link.body, () =>
            leaveFor("/settings/banks"),
          )}
          {sampleAvailable &&
            row(Sparkles, "lavender", s.money.sample.title, s.money.sample.body, loadSample)}
        </ul>
        <ul className="glass divide-hair mt-3 divide-y overflow-hidden text-[15px]">
          {(
            [
              [s.money.trust.balances, true],
              [s.money.trust.payments, true],
              [s.money.trust.move, false],
              [s.money.trust.login, false],
            ] as const
          ).map(([what, can]) => (
            <li key={what} className="flex items-center justify-between gap-4 px-4 py-3">
              <span>{what}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${can ? "bg-good/12 text-good" : "bg-soft text-ink-muted"}`}
              >
                {can ? s.money.trust.canSee : s.money.trust.never}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid">
          <GhostButton type="button" disabled={busy} onClick={() => go("savings")}>
            {s.money.skip}
          </GhostButton>
        </div>
        <ErrorLine message={error} />
      </>
    );
  else if (step === "savings")
    content = (
      <>
        {heading(s.savings.sub, s.savings.title, s.savings.body)}
        {bankFailed && (
          <p className="bg-soft mb-3 rounded-2xl px-4 py-3 text-[14px]">{s.savings.bankFailed}</p>
        )}
        <form
          className="glass grid gap-3 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submitSavings(savings.cents);
          }}
        >
          <Field label={s.savings.label} hint={s.savings.hint}>
            <input
              inputMode="decimal"
              value={savings.text}
              onChange={(e) =>
                setSavings({ text: e.target.value, cents: euroInputToCents(e.target.value) })
              }
              placeholder={s.savings.placeholder}
              className={inputClass}
            />
          </Field>
          <div className="grid gap-2.5">
            <PrimaryButton type="submit" disabled={busy || savings.text.trim() === ""}>
              {s.savings.continue}
            </PrimaryButton>
            <GhostButton type="button" disabled={busy} onClick={() => void submitSavings(0)}>
              {s.savings.none}
            </GhostButton>
          </div>
          <ErrorLine message={error} />
        </form>
      </>
    );
  else if (step === "invoices")
    content = (
      <>
        {heading(s.invoices.sub, s.invoices.title, s.invoices.body)}
        <div className="grid gap-2.5">
          <PrimaryButton
            type="button"
            onClick={() => {
              setZzp(true);
              go("client");
            }}
          >
            {s.invoices.yes}
          </PrimaryButton>
          <GhostButton
            type="button"
            onClick={() => {
              setZzp(false);
              go("done");
            }}
          >
            {s.invoices.no}
          </GhostButton>
        </div>
      </>
    );
  else if (step === "client")
    content = (
      <>
        {heading(s.client.sub, s.client.title, s.client.body)}
        <form
          className="glass grid gap-3 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (client.trim() !== "") void submitClient(client.trim());
          }}
        >
          <Field label={s.client.label} hint={s.client.hint}>
            <input
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder={s.client.placeholder}
              className={inputClass}
            />
          </Field>
          <div className="grid gap-2.5">
            <PrimaryButton type="submit" disabled={busy || client.trim() === ""}>
              {s.client.continue}
            </PrimaryButton>
            <GhostButton
              type="button"
              disabled={busy}
              onClick={() => {
                setClient("");
                go("done");
              }}
            >
              {s.client.later}
            </GhostButton>
          </div>
          <ErrorLine message={error} />
        </form>
      </>
    );
  else
    content = (
      <>
        {heading(s.done.sub, s.done.title, s.done.body)}
        <ul className="glass divide-hair divide-y overflow-hidden text-[16px]">
          <li className="flex items-baseline justify-between gap-4 px-4 py-3.5">
            <span className="text-ink-muted">{s.done.savings}</span>
            <span className="num">
              {savings.cents ? euroExact(savings.cents) : s.done.noSavings}
            </span>
          </li>
          <li className="flex items-baseline justify-between gap-4 px-4 py-3.5">
            <span className="text-ink-muted">{s.done.btw}</span>
            <span>
              {zzp ? (clientAdded ? s.done.btwOn(clientAdded) : s.done.btwNoClient) : s.done.btwOff}
            </span>
          </li>
        </ul>
        <div className="mt-5 grid">
          <PrimaryButton type="button" disabled={busy} onClick={() => void finish()}>
            {s.done.go}
          </PrimaryButton>
        </div>
        <ErrorLine message={error} />
      </>
    );

  const at = BAR[step];
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 py-5">
      <div className="flex items-center justify-between pb-6">
        <WordmarkReveal title={t.ui.brand} className="h-7 w-auto" />
        <LanguageSwitcher />
      </div>
      <div className="flex items-center justify-between pb-3">
        <button
          type="button"
          onClick={back}
          tabIndex={history.length > 1 ? 0 : -1}
          className={`text-accent -ml-1 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 text-sm font-semibold ${history.length > 1 ? "" : "invisible"}`}
        >
          <ChevronLeft className="size-4" aria-hidden />
          {s.back}
        </button>
      </div>
      <div
        role="progressbar"
        aria-label={s.label}
        aria-valuemin={1}
        aria-valuemax={SEGMENTS}
        aria-valuenow={Math.min(at + 1, SEGMENTS)}
        className="bg-track mb-6 flex h-1.5 gap-1 overflow-hidden rounded-full"
      >
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <i
            key={i}
            className="h-full flex-1 rounded-full transition-colors duration-300"
            style={{ background: i <= at ? "var(--ring-accent-from)" : "transparent" }}
          />
        ))}
      </div>
      <main ref={main} className="flex flex-1 flex-col">
        {content}
      </main>
    </div>
  );
}
