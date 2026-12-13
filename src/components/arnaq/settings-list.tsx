import { ChevronDown, ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Chip = "sky" | "mint" | "peach" | "rose" | "lavender" | "yellow" | "gray";

/** A titled group of rows on the settings home, in one glass card (like a phone's settings list). */
export function SettingsGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      {title && (
        <h2 className="text-ink-muted mb-2 px-2 text-[13px] font-semibold tracking-wide uppercase">
          {title}
        </h2>
      )}
      <ul className="glass divide-hair divide-y overflow-hidden">{children}</ul>
    </section>
  );
}

const rowClass =
  "flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-[16px] transition-colors active:bg-soft motion-reduce:transition-none";

/** One row that opens a settings screen: icon, name, what it is set to now, chevron. */
export function SettingsLink({
  href,
  icon: Icon,
  chip,
  label,
  value,
  danger,
}: {
  href: string;
  icon?: LucideIcon;
  chip?: Chip;
  label: string;
  value?: string;
  danger?: boolean;
}) {
  return (
    <li>
      <Link href={href} className={rowClass}>
        {Icon && chip && (
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-xl"
            style={{ background: `var(--chip-${chip})`, color: `var(--chip-${chip}-ink)` }}
          >
            <Icon className="size-[18px]" />
          </span>
        )}
        <span className={`min-w-0 flex-1 ${danger ? "text-bad" : ""}`}>{label}</span>
        {value && <span className="text-ink-muted shrink-0 text-[15px]">{value}</span>}
        <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-60" aria-hidden />
      </Link>
    </li>
  );
}

/** A row holding a control (a switch, a choice) instead of opening a screen. */
export function SettingsRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5">
      <span className="text-[16px]">{label}</span>
      {children}
    </li>
  );
}

/** The way back to the settings home, at the top of every settings screen. */
export function SettingsBack({ label }: { label: string }) {
  return (
    <Link
      href="/settings"
      className="text-accent -ml-1 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 text-sm font-semibold"
    >
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}

/** A settings card: rows on glass with hairlines between them (fields, switches, a fold). */
export function SettingsCard({
  children,
  as = "div",
}: {
  children: ReactNode;
  as?: "div" | "form";
}) {
  const Tag = as;
  return <Tag className="glass divide-hair divide-y overflow-hidden">{children}</Tag>;
}

/** A field inside a settings card, with the card's padding. */
export function CardField({ children }: { children: ReactNode }) {
  return <div className="px-4 py-3">{children}</div>;
}

/** The long explanation, folded away behind one line ("How … works"). */
export function HowItWorks({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="text-accent flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </summary>
      <div className="text-ink-muted grid max-w-[60ch] gap-2 px-4 pb-4 text-[14px] leading-snug">
        {children}
      </div>
    </details>
  );
}

/** The small uppercase title above a card on a settings screen. */
export function CardTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="text-ink-muted mb-2 px-2 text-[13px] font-semibold tracking-wide uppercase"
    >
      {children}
    </h2>
  );
}
