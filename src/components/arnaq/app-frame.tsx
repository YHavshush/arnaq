import { Repeat, Settings, TrendingUp, Upload, WalletCards, type LucideIcon } from "lucide-react";
import { Wordmark } from "./logo";
import { BreatheLoader } from "./motion";

const ICONS: LucideIcon[] = [WalletCards, TrendingUp, Repeat, Upload];

/**
 * The frame of a signed-in screen, drawn before the language and the account are known: the same containers as
 * AppShell, the Nav and HeroSkeleton, but with no text, no links and no i18n, so it can be prerendered as the static
 * shell and shown the moment the page opens. The real shell replaces it in the same place, so nothing jumps.
 * It is a silhouette only: keep the classes in step with shell.tsx, nav.tsx and states.tsx.
 */
export function AppFrame() {
  return (
    <div data-app-frame aria-busy="true" className="@container/app min-h-dvh">
      <div className="@min-[900px]/app:grid @min-[900px]/app:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-hidden
          className="liquid group/nav fixed bottom-[calc(22px+env(safe-area-inset-bottom,0px))] left-1/2 z-20 grid w-[min(396px,calc(100%-40px))] -translate-x-1/2 grid-cols-4 rounded-full p-1.5 @min-[900px]/app:hidden"
        >
          {ICONS.map((Icon, i) => (
            <span
              key={i}
              className="text-ink-muted relative z-10 grid min-h-11 content-center justify-items-center gap-0.5 rounded-full px-1 py-1"
            >
              <Icon className="size-[19px]" />
              <span className="h-4" />
            </span>
          ))}
        </nav>
        <aside
          aria-hidden
          className="glass-nav sticky top-0 hidden h-dvh flex-col gap-1 self-start border-y-0 border-s-0 px-3 py-5 @min-[900px]/app:flex"
        >
          <div className="px-3 pb-5">
            <Wordmark className="h-6 w-auto" />
          </div>
          {ICONS.map((Icon, i) => (
            <span
              key={i}
              className="text-ink-muted flex min-h-11 items-center gap-3 rounded-xl px-3"
            >
              <Icon className="size-[18px]" />
            </span>
          ))}
        </aside>
        <div className="mx-auto w-full max-w-[760px] px-4 pt-3 pb-36 @min-[900px]/app:max-w-[1040px] @min-[900px]/app:px-8 @min-[900px]/app:pt-6 @min-[900px]/app:pb-14">
          <div aria-hidden className="flex items-center justify-between pb-2">
            <Wordmark className="h-5 w-auto @min-[900px]/app:invisible" />
            <div className="flex gap-2">
              <span className="liquid grid size-11 place-items-center rounded-full">
                <Settings className="size-[18px]" />
              </span>
            </div>
          </div>
          <div aria-hidden className="flex flex-col items-center gap-5 pt-2">
            <div className="grid size-56 place-items-center">
              <BreatheLoader />
            </div>
            <div className="shimmer h-6 w-64 max-w-full rounded-full" />
            <div className="mt-6 grid w-full grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="glass shimmer h-24" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
