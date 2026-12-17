"use client";

import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  Sparkles,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Field, GhostButton, PrimaryButton, inputClass } from "./form";
import { LanguageSwitcher } from "./language-switcher";
import { WordmarkReveal } from "./motion";

type Step = "money" | "savings" | "invoices" | "client" | "done";
/** The steps: the client question belongs to the invoices step; "done" is the end, with no step of its own. */
const BAR: Step[] = ["money", "savings", "invoices", "done"];

/**
 * MOCK ONLY (branch claude/onboarding-mock): the first-run setup, built from the app's own pieces (page header, glass
 * cards, settings-style rows, the same buttons and fade) with a back link. English text lives here; it moves to the
 * catalogs (en and nl) if approved. Saves nothing.
 */
export function SetupPreview() {
  const [history, setHistory] = useState<Step[]>(["money"]);
  const step = history[history.length - 1];
  const [how, setHow] = useState<string | null>(null);
  const [savings, setSavings] = useState("");
  const [zzp, setZzp] = useState<boolean | null>(null);
  const [client, setClient] = useState("");
  const go = (to: Step) => setHistory((h) => [...h, to]);
  const back = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  const restart = () => setHistory(["money"]);
  const at = BAR.indexOf(step === "client" ? "invoices" : step);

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
        {BAR.slice(0, 3).map((_, i) => (
          <i
            key={i}
            className="h-full flex-1 rounded-full transition-colors duration-300"
            style={{
              background: i < Math.min(at + 1, 3) ? "var(--ring-accent-from)" : "transparent",
            }}
          />
        ))}
      </div>

      <main key={step} className="fade-in flex flex-1 flex-col">
        {step === "money" && (
          <>
            {heading("Welcome", "add your money", "arnaq only reads. It never moves money.")}
            <ul className="glass divide-hair divide-y overflow-hidden">
              {row(Upload, "sky", "Upload a statement", "Rabobank PDF or a CSV", () => {
                setHow("upload");
                go("savings");
              })}
              {row(Landmark, "mint", "Link your bank", "Read-only, you agree at your bank", () => {
                setHow("link");
                go("savings");
              })}
              {row(
                Sparkles,
                "lavender",
                "Look around first",
                "Sample data, remove it any time",
                () => {
                  setHow("sample");
                  go("savings");
                },
              )}
            </ul>
          </>
        )}

        {step === "savings" && (
          <>
            {heading("Your money", "your savings today", "What does your bank app say?")}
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
                    go("done");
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
                if (client.trim() !== "") go("done");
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
                    go("done");
                  }}
                >
                  Add clients later
                </GhostButton>
              </div>
            </form>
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
                    : how === "link"
                      ? "Link your bank next"
                      : "Upload your first statement"}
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
