"use client";

import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  Sparkles,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Field, GhostButton, PrimaryButton, inputClass } from "./form";
import { LanguageSwitcher } from "./language-switcher";
import { WordmarkReveal } from "./motion";

type Step = "savings" | "invoices" | "client" | "money" | "upload" | "link" | "done";
/** The three steps of the bar: the client question belongs to invoices, upload and link belong to money. */
const BAR = { savings: 0, invoices: 1, client: 1, money: 2, upload: 2, link: 2, done: 3 } as const;
const BANKS = ["Rabobank", "Revolut", "ING", "ABN AMRO", "Knab", "Another bank"];

/**
 * MOCK ONLY (branch claude/onboarding-mock): the first-run setup, built from the app's own pieces (page header, glass
 * cards, settings-style rows, the same buttons and fade) with a back link. English text lives here; it moves to the
 * catalogs (en and nl) if approved. Saves nothing.
 */
export function SetupPreview() {
  const [history, setHistory] = useState<Step[]>(["savings"]);
  const [dir, setDir] = useState<1 | -1>(1);
  const main = useRef<HTMLElement>(null);
  const step = history[history.length - 1];
  const [how, setHow] = useState<string | null>(null);
  const [savings, setSavings] = useState("");
  const [zzp, setZzp] = useState<boolean | null>(null);
  const [client, setClient] = useState("");
  const go = (to: Step) => {
    setDir(1);
    setHistory((h) => [...h, to]);
  };
  const back = () => {
    setDir(-1);
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  };
  const restart = () => {
    setDir(-1);
    setHistory(["savings"]);
  };
  const at = BAR[step];
  // The next screen slides in from the side you are going to (forward from the right, back from the left).
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    main.current?.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 36}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 380, easing: "cubic-bezier(.3,.8,.3,1)" },
    );
  }, [step, dir]);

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
        className="active:bg-soft flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors motion-reduce:transition-none"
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
  const wide = (children: ReactNode) => <div className="grid gap-2.5">{children}</div>;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 py-5">
      <div className="flex items-center justify-between pb-6">
        <WordmarkReveal title="arnaq" className="h-7 w-auto" />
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
          Back
        </button>
        <span className="text-ink-muted text-sm">
          {step === "done" ? "Done" : `Step ${at + 1} of 3`}
        </span>
      </div>
      <div aria-hidden className="bg-track mb-6 flex h-1.5 gap-1 overflow-hidden rounded-full">
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            className="h-full flex-1 rounded-full transition-colors duration-300"
            style={{
              background: i < Math.min(at + 1, 3) ? "var(--ring-accent-from)" : "transparent",
            }}
          />
        ))}
      </div>

      <main ref={main} className="flex flex-1 flex-col">
        {step === "savings" && (
          <>
            {heading("Welcome", "your savings today", "What does your bank app say?")}
            <form
              className="glass grid gap-3 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (savings.trim() !== "") go("invoices");
              }}
            >
              <Field
                label="Savings balance today"
                hint="arnaq keeps it up to date from your statements."
              >
                <input
                  inputMode="decimal"
                  value={savings}
                  onChange={(e) => setSavings(e.target.value)}
                  placeholder="1.250,00"
                  className={inputClass}
                />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryButton type="submit" disabled={savings.trim() === ""}>
                  Continue
                </PrimaryButton>
                <GhostButton
                  type="button"
                  onClick={() => {
                    setSavings("");
                    go("invoices");
                  }}
                >
                  I have no savings
                </GhostButton>
              </div>
            </form>
          </>
        )}

        {step === "invoices" && (
          <>
            {heading(
              "Your work",
              "do you send invoices?",
              "Then arnaq keeps the BTW apart for you.",
            )}
            {wide(
              <>
                <PrimaryButton
                  type="button"
                  onClick={() => {
                    setZzp(true);
                    go("client");
                  }}
                >
                  Yes, I work for myself
                </PrimaryButton>
                <GhostButton
                  type="button"
                  onClick={() => {
                    setZzp(false);
                    go("money");
                  }}
                >
                  No, salary or allowance
                </GhostButton>
              </>,
            )}
          </>
        )}

        {step === "client" && (
          <>
            {heading("Your work", "who pays you?", "Payments with this name get BTW set aside.")}
            <form
              className="glass grid gap-3 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (client.trim() !== "") go("money");
              }}
            >
              <Field label="Name of a client" hint="Add more clients later in Settings.">
                <input
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Acme"
                  className={inputClass}
                />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryButton type="submit" disabled={client.trim() === ""}>
                  Continue
                </PrimaryButton>
                <GhostButton
                  type="button"
                  onClick={() => {
                    setClient("");
                    go("money");
                  }}
                >
                  Add clients later
                </GhostButton>
              </div>
            </form>
          </>
        )}

        {step === "money" && (
          <>
            {heading("Your money", "add your money", "arnaq only reads. It never moves money.")}
            <ul className="glass divide-hair divide-y overflow-hidden">
              {row(Upload, "sky", "Upload a statement", "Rabobank PDF or a CSV", () =>
                go("upload"),
              )}
              {row(Landmark, "mint", "Link your bank", "Read-only, you agree at your bank", () =>
                go("link"),
              )}
              {row(
                Sparkles,
                "lavender",
                "Look around first",
                "Sample data, remove it any time",
                () => {
                  setHow("sample");
                  go("done");
                },
              )}
            </ul>
          </>
        )}

        {step === "upload" && (
          <>
            {heading(
              "Your money",
              "upload a statement",
              "One statement per bank and month. arnaq skips duplicates.",
            )}
            <div className="glass grid gap-3 border border-dashed p-5 text-center">
              <p className="text-[16px] font-semibold">Choose your bank statement</p>
              <p className="text-ink-muted text-[14px]">
                Rabobank PDF, or a CSV from Revolut, ING, ABN AMRO or Knab.
              </p>
              <div className="flex justify-center">
                <PrimaryButton
                  type="button"
                  onClick={() => {
                    setHow("upload");
                    go("done");
                  }}
                >
                  Choose file
                </PrimaryButton>
              </div>
            </div>
            <div className="mt-4">
              <GhostButton
                type="button"
                onClick={() => {
                  setHow("later");
                  go("done");
                }}
              >
                I will do this later
              </GhostButton>
            </div>
          </>
        )}

        {step === "link" && (
          <>
            {heading(
              "Your money",
              "link your bank",
              "You agree at your bank. arnaq can only read, and the link ends after about six months.",
            )}
            <ul className="glass divide-hair divide-y overflow-hidden">
              {BANKS.map((bank) => (
                <li key={bank}>
                  <button
                    type="button"
                    onClick={() => {
                      setHow(`link:${bank}`);
                      go("done");
                    }}
                    className="active:bg-soft flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[16px] transition-colors motion-reduce:transition-none"
                  >
                    {bank}
                    <ChevronRight className="text-ink-muted size-4 opacity-60" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-ink-muted mt-3 px-1 text-[13px]">
              Tapping a bank sends you to it to agree, then brings you back here.
            </p>
          </>
        )}

        {step === "done" && (
          <>
            {heading("All set", "you are ready", "You can change all of this in Settings.")}
            <ul className="glass divide-hair divide-y overflow-hidden text-[16px]">
              <li className="flex items-baseline justify-between gap-4 px-4 py-3.5">
                <span className="text-ink-muted">Money</span>
                <span>
                  {how === "sample"
                    ? "Sample data"
                    : how?.startsWith("link:")
                      ? `Linking ${how.slice(5)}`
                      : how === "upload"
                        ? "Statement uploaded"
                        : "Add it later from Today"}
                </span>
              </li>
              <li className="flex items-baseline justify-between gap-4 px-4 py-3.5">
                <span className="text-ink-muted">Savings</span>
                <span className="num">{savings ? `€${savings}` : "None"}</span>
              </li>
              <li className="flex items-baseline justify-between gap-4 px-4 py-3.5">
                <span className="text-ink-muted">BTW</span>
                <span>{zzp ? (client ? `On, ${client}` : "On, no clients yet") : "Off"}</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <PrimaryButton type="button" onClick={restart}>
                Go to today
              </PrimaryButton>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
