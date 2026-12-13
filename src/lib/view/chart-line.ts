import type { MonthKind } from "@/lib/forecast/forecast";

/**
 * Where the chart's line is solid and where it turns dashed. Solid runs through the last month that is not wholly
 * ahead (the current month included: it is partly real), so last month to this month is drawn as actual. Dashed runs
 * from that month to the end; null when no month is ahead.
 */
export function lineSplit(points: { kind: MonthKind }[]): {
  solidTo: number;
  dashFrom: number | null;
} {
  const firstAhead = points.findIndex((p) => p.kind === "forecast");
  if (firstAhead === -1) return { solidTo: Math.max(points.length - 1, 0), dashFrom: null };
  const solidTo = Math.max(firstAhead - 1, 0);
  return { solidTo, dashFrom: solidTo };
}
