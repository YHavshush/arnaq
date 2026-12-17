import { StatusChip } from "./status-chip";

/**
 * What the BTW card and the income tax card share: one question answered at a glance. A small label, the amount that
 * matters in large type, a status chip, a progress bar with its figures, one muted note, and the details below.
 */
export function SetAsideCard({
  label,
  amount,
  chip,
  fill,
  progress,
  note,
  lines,
  children,
}: {
  label: string;
  amount: string;
  chip?: { status: "matched" | "expected" | "idle"; label: string };
  /** 0 to 1; left out for a paid quarter, which shows no bar. */
  fill?: number;
  progress?: string;
  note?: string;
  lines: [string, string][];
  children?: React.ReactNode;
}) {
  return (
    <div className="glass p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-ink-muted text-[13px]">{label}</p>
          <p className="num font-display mt-0.5 text-[32px] leading-none font-medium tracking-tight">
            {amount}
          </p>
        </div>
        {chip && <StatusChip status={chip.status} label={chip.label} />}
      </div>
      {fill !== undefined && (
        <>
          <div aria-hidden className="bg-track mt-3 h-1.5 overflow-hidden rounded-full">
            <i
              className="bg-accent block h-full rounded-full"
              style={{ width: `${fill * 100}%` }}
            />
          </div>
          {progress && <p className="num text-ink-muted mt-1.5 text-[13px]">{progress}</p>}
        </>
      )}
      {note && <p className="text-ink-muted mt-2 text-[13px]">{note}</p>}
      {lines.length > 0 && (
        <dl className="border-hair mt-3 grid gap-1.5 border-t pt-3 text-[14px]">
          {lines.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
}
