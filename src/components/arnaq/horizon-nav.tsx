"use client";

import { useEffect, useRef, useState } from "react";
import { StepLink } from "./step-link";

const reduced = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The 3 / 6 / 12 months picker. The tapped choice is selected at once, before the new numbers have arrived, and the chart
 * (or plan grid) shows a loading shimmer while it loads (`data-stepping`, see globals.css). When the new numbers are there they
 * fade in, so the page does not just snap to its new height and values.
 */
export function HorizonNav({
  base,
  horizons,
  months,
  label,
  className,
}: {
  base: "/forecast" | "/plan";
  horizons: readonly number[];
  months: number;
  label: string;
  className: string;
}) {
  const [picked, setPicked] = useState<{ h: number; from: number } | null>(null);
  const shown = picked && picked.from === months ? picked.h : months;
  const stepping = picked !== null && picked.from === months && picked.h !== months;
  const first = useRef(true);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-stepping", stepping);
    return () => document.documentElement.removeAttribute("data-stepping");
  }, [stepping]);

  // The new numbers have arrived: fade them in.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced()) return;
    document
      .querySelector("[data-step-target]")
      ?.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
  }, [months]);

  // A tap that never leads anywhere (offline) should not leave the page dimmed.
  useEffect(() => {
    if (!stepping) return;
    const id = setTimeout(() => setPicked(null), 6000);
    return () => clearTimeout(id);
  }, [stepping]);

  return (
    <nav aria-label={label} className={className}>
      {horizons.map((h) => (
        <StepLink
          key={h}
          href={`${base}?months=${h}`}
          current={h === shown}
          onPick={() => setPicked({ h, from: months })}
          className="tap seg-item inline-flex min-h-9 min-w-9 items-center justify-center px-2.5 text-sm font-semibold"
        >
          {h}
        </StepLink>
      ))}
    </nav>
  );
}
