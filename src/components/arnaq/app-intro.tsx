"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { INTRO_KEY } from "@/design/app-intro-script";
import { LETTER_A, LETTER_Q } from "./logo";

/** Longest the intro can take (fly-in, rest and fade, see .app-intro in globals.css) plus some room. */
const GIVE_UP_MS = 4000;

/**
 * The short logo intro when the app is opened from closed: the a and q fly in, meet and rest, then the screen
 * underneath fades in. It is in the prerendered shell, so it is the first thing painted, and its animation is pure
 * CSS (globals.css), so it starts then and not after hydration. An inline script decides before that paint whether it
 * shows at all (app-intro-script.ts, rendered next to this in the layout), so a reload in the same session shows
 * nothing. This code only remembers that the intro played and removes the overlay once it has faded out.
 */
export function AppIntro() {
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || !html.hasAttribute("data-intro")) {
      setOver(true);
      return;
    }
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* no storage: it may play again next time, which is harmless */
    }
    const finish = () => {
      html.removeAttribute("data-intro");
      setOver(true);
    };
    el.addEventListener("animationend", (e) => {
      if (e.target === el) finish();
    });
    const timer = setTimeout(finish, GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, []);

  if (over) return null;
  return (
    <div ref={root} aria-hidden className="app-intro">
      <svg
        viewBox="-6 -6 133 90"
        className="w-[150px] overflow-visible"
        fill="none"
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g style={{ stroke: "var(--ring-accent-from)" }}>
          <g data-a>{LETTER_A}</g>
        </g>
        <g transform="translate(64 0)" style={{ stroke: "var(--ring-accent-to)" }}>
          <g data-q>{LETTER_Q}</g>
        </g>
      </svg>
    </div>
  );
}
