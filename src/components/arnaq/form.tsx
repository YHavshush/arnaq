import type { ReactNode } from "react";

export const inputClass =
  "bg-soft border-hair focus-visible:border-accent min-h-11 w-full rounded-xl border px-3 text-base outline-none";

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
      {hint && <span className="text-ink-muted text-[13px] font-normal">{hint}</span>}
    </label>
  );
}

export function PrimaryButton({ children, ...rest }: React.ComponentProps<"button">) {
  return (
    <button
      {...rest}
      className="bg-action text-action-ink min-h-11 rounded-full px-5 text-[15px] font-semibold transition-transform active:scale-[.97] disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, ...rest }: React.ComponentProps<"button">) {
  return (
    <button
      {...rest}
      className="bg-soft text-accent min-h-11 rounded-full px-4 text-[15px] font-semibold transition-transform active:scale-[.97] disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

/** For what cannot be undone (erase everything): it does not look like a harmless button. */
export function DangerButton({ children, ...rest }: React.ComponentProps<"button">) {
  return (
    <button
      {...rest}
      className="border-bad text-bad min-h-11 rounded-full border bg-transparent px-5 text-[15px] font-semibold transition-transform active:scale-[.97] disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {children}
    </button>
  );
}

export function ErrorLine({ message }: { message: string | null }) {
  return message ? (
    <p role="alert" className="text-bad text-sm font-medium">
      {message}
    </p>
  ) : null;
}

/** An on/off switch. Put it inside a SwitchRow (a label), which gives it its name and a full-width tap target. */
export function Switch({
  checked,
  onChange,
  describedBy,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className={`tap relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
        checked ? "bg-select" : "bg-track ring-hair ring-1 ring-inset"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-[2px] left-[2px] size-[27px] rounded-full bg-white shadow-md transition-transform duration-200 motion-reduce:transition-none ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

/** One settings row with a switch: the name (and a short line under it) on the left, the switch on the right. */
export function SwitchRow({
  label,
  hint,
  hintId,
  children,
}: {
  label: string;
  hint?: string;
  hintId?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2.5">
      <span className="min-w-0">
        <span className="block text-[16px]">{label}</span>
        {hint && (
          <span id={hintId} className="text-ink-muted block text-[13px]">
            {hint}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}
