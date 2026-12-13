"use client";

import { Check, Landmark, Sparkles, Upload } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Field, GhostButton, PrimaryButton, inputClass } from "./form";

type Step = "money" | "savings" | "invoices" | "client" | "done";
const ORDER: Step[] = ["money", "savings", "invoices", "done"];

/** MOCK ONLY: English text kept here; moves to the catalogs (en and nl) if the flow is approved. Saves nothing. */
export function SetupPreview() {
  const [step, setStep] = useState<Step>("money");
  const [how, setHow] = useState<string | null>(null);
  const [savings, setSavings] = useState("");
  const [zzp, setZzp] = useState<boolean | null>(null);
  const [client, setClient] = useState("");
  const n = Math.min(ORDER.indexOf(step === "client" ? "invoices" : step) + 1, 3);

  const option = (icon: ReactNode, title: string, body: string, value: string) => (
    <button
      type="button"
      onClick={() => {
        setHow(value);
        setStep("savings");
      }}
      className="glass grid w-full cursor-pointer grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3 p-4 text-left active:opacity-70"
    >
      <span className="bg-soft text-accent grid size-10 place-content-center rounded-xl">
        {icon}
      </span>
      <span>
        <span className="block text-base font-semibold">{title}</span>
        <span className="text-ink-muted mt-0.5 block text-[14px]">{body}</span>
      </span>
    </button>
  );

  return (
    <div className="grid gap-4">
      {step !== "done" && (
        <p className="text-ink-muted px-1 text-[13px]" aria-live="polite">
          Step {n} of 3
        </p>
      )}

      {step === "money" && (
        <>
          <h1 className="font-display text-[32px] leading-[1.1] font-medium tracking-tight">
            How should money get into arnaq?
          </h1>
          <p className="text-ink-muted text-[15px]">
            arnaq only reads. It never moves money. You can change this later.
          </p>
          <div className="grid gap-3">
            {option(
              <Upload className="size-5" aria-hidden />,
              "Upload a bank statement",
              "Rabobank PDF, or a CSV from Revolut, ING, ABN AMRO or Knab.",
              "upload",
            )}
            {option(
              <Landmark className="size-5" aria-hidden />,
              "Link your bank",
              "Transactions arrive by themselves. Your bank asks you to agree.",
              "link",
            )}
            {option(
              <Sparkles className="size-5" aria-hidden />,
              "Look around with sample data",
              "Invented payments, so you can see how it works. Remove them any time.",
              "sample",
            )}
          </div>
        </>
      )}

      {step === "savings" && (
        <>
          <h1 className="font-display text-[32px] leading-[1.1] font-medium tracking-tight">
            What is in your savings today?
          </h1>
          <p className="text-ink-muted text-[15px]">
            Type what your bank app says for your savings account. arnaq keeps it up to date from
            your statements and asks again if it drifts.
          </p>
          <form
            className="glass grid gap-3 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              setStep("invoices");
            }}
          >
            <Field label="Savings balance today">
              <input
                inputMode="decimal"
                value={savings}
                onChange={(e) => setSavings(e.target.value)}
                placeholder="1.250,00"
                className={inputClass}
              />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <PrimaryButton type="submit">Save</PrimaryButton>
              <GhostButton
                type="button"
                onClick={() => {
                  setSavings("");
                  setStep("invoices");
                }}
              >
                I have no savings
              </GhostButton>
            </div>
          </form>
        </>
      )}

      {(step === "invoices" || step === "client") && (
        <>
          <h1 className="font-display text-[32px] leading-[1.1] font-medium tracking-tight">
            Do you send invoices?
          </h1>
          <p className="text-ink-muted text-[15px]">
            If you work for yourself, arnaq keeps the BTW and part of the income tax apart, so it
            never looks like money to spend.
          </p>
          {step === "invoices" && (
            <div className="grid gap-3">
              <PrimaryButton
                type="button"
                onClick={() => {
                  setZzp(true);
                  setStep("client");
                }}
              >
                Yes, I work for myself
              </PrimaryButton>
              <GhostButton
                type="button"
                onClick={() => {
                  setZzp(false);
                  setStep("done");
                }}
              >
                No, I have a salary or allowance
              </GhostButton>
            </div>
          )}
          {step === "client" && (
            <form
              className="glass grid gap-3 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                setStep("done");
              }}
            >
              <Field
                label="Name of a client who pays you"
                hint="Payments with this name get BTW set aside. Add more clients later in Settings."
              >
                <input
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Acme"
                  className={inputClass}
                  autoFocus
                />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryButton type="submit">Save</PrimaryButton>
                <GhostButton type="button" onClick={() => setStep("done")}>
                  Add clients later
                </GhostButton>
              </div>
            </form>
          )}
        </>
      )}

      {step === "done" && (
        <>
          <h1 className="font-display text-[32px] leading-[1.1] font-medium tracking-tight">
            You are set.
          </h1>
          <ul className="glass divide-hair divide-y overflow-hidden">
            {[
              how === "link"
                ? "Bank: link it next"
                : how === "sample"
                  ? "Sample data loaded"
                  : "Bank: upload your first statement next",
              savings ? `Savings: €${savings}` : "Savings: none",
              zzp ? `BTW on${client ? `, first client ${client}` : ""}` : "No BTW",
            ].map((line) => (
              <li key={line} className="flex items-center gap-3 px-4 py-3 text-[15px]">
                <Check aria-hidden className="text-good size-4" strokeWidth={3} />
                {line}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton type="button" onClick={() => setStep("money")}>
              Go to today
            </PrimaryButton>
            <GhostButton type="button" onClick={() => setStep("money")}>
              Start the preview again
            </GhostButton>
          </div>
        </>
      )}
    </div>
  );
}
