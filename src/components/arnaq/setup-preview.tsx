"use client";

import { ChevronLeft, Landmark, Sparkles, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { LanguageSwitcher } from "./language-switcher";
import { BACKGROUNDS, EASE, Glow, Reveal, glowStops, play, q, useOnActive } from "./onboarding";

type Step = "money" | "savings" | "invoices" | "client" | "done";
const ORDER: Step[] = ["money", "savings", "invoices", "client", "done"];
/** The dots: the client question belongs to the invoices dot. */
const DOTS: Step[] = ["money", "savings", "invoices", "done"];

/**
 * MOCK ONLY (branch claude/onboarding-mock): the first-run setup, dressed like /welcome (same background, slide, glow,
 * type and dots) with a back button. English text lives here; it moves to the catalogs (en and nl) if approved. Saves
 * nothing.
 */
export function SetupPreview() {
  const [history, setHistory] = useState<Step[]>(["money"]);
  const step = history[history.length - 1];
  const index = ORDER.indexOf(step);
  const [how, setHow] = useState<string | null>(null);
  const [savings, setSavings] = useState("");
  const [zzp, setZzp] = useState<boolean | null>(null);
  const [client, setClient] = useState("");

  const go = (to: Step) => setHistory((h) => [...h, to]);
  const back = () => setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  const restart = () => setHistory(["money"]);
  const dot = DOTS.indexOf(step === "client" ? "invoices" : step);

  const choice = (icon: ReactNode, title: string, body: string, onClick: () => void) => (
    <button
      type="button"
      data-pop
      onClick={onClick}
      className="glass grid w-full cursor-pointer grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-3 p-3.5 text-left active:opacity-70"
    >
      <span className="bg-soft text-accent grid size-11 place-content-center rounded-xl">
        {icon}
      </span>
      <span>
        <span className="block text-base font-semibold">{title}</span>
        <span className="text-ink-muted block text-[13px]">{body}</span>
      </span>
    </button>
  );
  const primary = (label: string, onClick: () => void, disabled = false) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-ink dark:text-canvas min-h-12 w-full rounded-full px-5 text-base font-semibold shadow-[0_10px_28px_-10px_var(--ring-accent-from)] disabled:opacity-50"
      style={{ background: "var(--ring-accent-from)" }}
    >
      {label}
    </button>
  );
  const quiet = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="glass min-h-11 w-full !rounded-full px-5 text-[15px] font-medium"
    >
      {label}
    </button>
  );
  const bigInput = (
    value: string,
    set: (v: string) => void,
    placeholder: string,
    label: string,
    euro = false,
  ) => (
    <label data-pop className="grid w-full gap-2 text-center">
      <span className="sr-only">{label}</span>
      <span className="font-display flex items-baseline justify-center gap-1 text-[44px] leading-none">
        {euro && <span className="text-ink-muted">€</span>}
        <input
          inputMode={euro ? "decimal" : "text"}
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder={placeholder}
          className="placeholder:text-ink-muted/50 w-full min-w-0 border-b-2 bg-transparent text-center outline-none"
          style={{ borderColor: "var(--ring-accent-from)", maxWidth: "9ch" }}
        />
      </span>
    </label>
  );

  const screens: Record<
    Step,
    { title: string; body: string; visual: ReactNode; actions: ReactNode }
  > = {
    money: {
      title: "add your\nmoney.",
      body: "arnaq only reads. It never moves money.",
      visual: (
        <div className="grid w-full gap-2.5">
          {choice(
            <Upload className="size-5" aria-hidden />,
            "Upload a statement",
            "Rabobank PDF or a CSV",
            () => {
              setHow("upload");
              go("savings");
            },
          )}
          {choice(
            <Landmark className="size-5" aria-hidden />,
            "Link your bank",
            "Read-only, you agree at your bank",
            () => {
              setHow("link");
              go("savings");
            },
          )}
          {choice(
            <Sparkles className="size-5" aria-hidden />,
            "Look around first",
            "Sample data, remove it any time",
            () => {
              setHow("sample");
              go("savings");
            },
          )}
        </div>
      ),
      actions: null,
    },
    savings: {
      title: "your savings\ntoday.",
      body: "What does your bank app say?",
      visual: bigInput(savings, setSavings, "1.250", "Savings balance today", true),
      actions: (
        <>
          {primary("Continue", () => go("invoices"), savings.trim() === "")}
          {quiet("I have no savings", () => {
            setSavings("");
            go("invoices");
          })}
        </>
      ),
    },
    invoices: {
      title: "do you send\ninvoices?",
      body: "Then arnaq keeps the BTW apart.",
      visual: (
        <div data-pop className="grid w-full gap-2.5">
          {primary("Yes, I work for myself", () => {
            setZzp(true);
            go("client");
          })}
          {quiet("No, salary or allowance", () => {
            setZzp(false);
            go("done");
          })}
        </div>
      ),
      actions: null,
    },
    client: {
      title: "who pays\nyou?",
      body: "Payments with this name get BTW set aside.",
      visual: bigInput(client, setClient, "Acme", "Name of a client"),
      actions: (
        <>
          {primary("Continue", () => go("done"), client.trim() === "")}
          {quiet("Add clients later", () => {
            setClient("");
            go("done");
          })}
        </>
      ),
    },
    done: {
      title: "all set.",
      body: [
        how === "sample" ? "Sample data" : how === "link" ? "Bank next" : "First statement next",
        savings ? `savings €${savings}` : "no savings",
        zzp ? "BTW on" : "no BTW",
      ].join(" · "),
      visual: (
        <svg viewBox="0 0 120 120" className="relative size-[132px]" fill="none" aria-hidden>
          <circle
            cx="60"
            cy="60"
            r="52"
            stroke="var(--ring-accent-from)"
            strokeWidth="6"
            opacity=".35"
          />
          <path
            data-draw
            d="M36 62 L54 80 L86 42"
            stroke="var(--ring-accent-from)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
          />
        </svg>
      ),
      actions: (
        <>
          {primary("Go to today", restart)}
          {quiet("Start the preview again", restart)}
        </>
      ),
    },
  };

  return (
    <div className="onb fixed inset-0 z-50 overflow-hidden" role="region" aria-label="Setup">
      {BACKGROUNDS.map((bg, i) => (
        <div
          key={i}
          aria-hidden
          className="absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
          style={{ opacity: dot % 3 === i ? 1 : 0 }}
        >
          <div className="absolute inset-0 dark:hidden" style={{ background: "var(--page-bg)" }} />
          <div className="absolute inset-0 hidden dark:block" style={{ background: bg }} />
        </div>
      ))}
      <div className="relative mx-auto flex h-dvh min-h-[640px] max-w-[430px] flex-col overflow-hidden">
        <div className="absolute top-5 right-4 left-3 z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={back}
            aria-label="Back"
            tabIndex={history.length > 1 ? 0 : -1}
            className={`liquid grid size-11 place-items-center rounded-full transition-opacity ${history.length > 1 ? "" : "pointer-events-none opacity-0"}`}
          >
            <ChevronLeft className="size-[18px]" aria-hidden />
          </button>
          <span className="num text-ink-muted text-xs tracking-[.08em]">
            {`0${dot + 1} / 0${DOTS.length}`}
          </span>
          <LanguageSwitcher />
        </div>
        <div
          className="flex min-h-0 flex-1 transition-transform duration-[550ms] ease-[cubic-bezier(.3,.8,.3,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(${-index * 100}%)` }}
        >
          {ORDER.map((s, k) => (
            <StepScreen key={s} active={index === k} offset={k - index} {...screens[s]} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2" aria-hidden>
          {DOTS.map((_, k) => (
            <i
              key={k}
              className={`h-[7px] rounded-full transition-all duration-300 ${dot === k ? "w-[22px]" : "w-[7px]"}`}
              style={{ background: dot === k ? "var(--ring-accent-from)" : "var(--track)" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** One screen: the title rises in, the glow breathes behind the content, the content pops in; same grid as /welcome. */
function StepScreen({
  active,
  offset,
  title,
  body,
  visual,
  actions,
}: {
  active: boolean;
  offset: number;
  title: string;
  body: string;
  visual: ReactNode;
  actions: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useOnActive(active, root, (el) => [
    ...glowStops(el, "steady"),
    ...[...el.querySelectorAll("[data-pop]")].map((p, i) =>
      play(
        p,
        [
          { opacity: 0, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { delay: 220 + i * 110, duration: 650, easing: EASE },
      ),
    ),
    play(q(el, "[data-draw]"), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      delay: 300,
      duration: 900,
      easing: EASE,
    }),
  ]);
  return (
    <section
      ref={root}
      aria-hidden={!active}
      className="grid w-full flex-none grid-rows-[230px_1fr_140px] px-6"
    >
      <Reveal active={active} className="grid content-start gap-3 pt-[72px]">
        <h1 className="font-display text-[clamp(40px,12.5vw,52px)] leading-[.98] font-normal tracking-[-0.02em] whitespace-pre-line">
          {title}
        </h1>
        <p className="text-ink-muted max-w-[31ch] text-[15px]">{body}</p>
      </Reveal>
      <div
        className="relative grid place-items-center transition-transform duration-[550ms] ease-[cubic-bezier(.3,.8,.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(${offset * 60}px)` }}
      >
        <Glow steady />
        <div className="relative w-full">{visual}</div>
      </div>
      <div className="grid content-end gap-2.5 pb-11">{actions}</div>
    </section>
  );
}
