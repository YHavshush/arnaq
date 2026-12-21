"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { INTRO_KEY, introScript } from "@/design/app-intro-script";
import { LETTER_A, LETTER_Q } from "./logo";

const EASE = "cubic-bezier(.3,.8,.3,1)";
const FLY_MS = 1100;
const SHOW_MS = 1400;
const FADE_MS = 400;

/**
 * The short logo intro when the app is opened from closed: the a and q fly in, meet and rest, then the screen
 * underneath fades in. It is in the prerendered shell, so it is the first thing painted; an inline script decides
 * before that paint whether it shows at all (see app-intro-script.ts), so a reload in the same session shows nothing.
 * The CSS hides it for good after a few seconds even if this code never runs.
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
    const anims: Animation[] = [];
    const fly = (sel: string, x: number, deg: number) => {
      const g = el.querySelector<SVGGElement>(sel);
      if (!g) return;
      Object.assign(g.style, { transformBox: "fill-box", transformOrigin: "center" });
      anims.push(
        g.animate(
          [
            { transform: `translateX(${x}px) rotate(${deg}deg)`, opacity: 0 },
            { transform: "translateX(0) rotate(0)", opacity: 1 },
          ],
          { duration: FLY_MS, easing: EASE, fill: "both" },
        ),
      );
    };
    fly("[data-a]", -70, -200);
    fly("[data-q]", 70, 200);
    const timer = setTimeout(() => {
      const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FADE_MS,
        fill: "forwards",
      });
      anims.push(fade);
      fade.onfinish = () => {
        html.removeAttribute("data-intro");
        setOver(true);
      };
    }, SHOW_MS);
    return () => {
      clearTimeout(timer);
      for (const x of anims) x.cancel();
    };
  }, []);

  if (over) return null;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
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
    </>
  );
}
