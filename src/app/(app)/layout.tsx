import { Suspense, type ReactNode } from "react";
import { AppFrame } from "@/components/arnaq/app-frame";
import { AppIntro } from "@/components/arnaq/app-intro";
import { AppShell } from "@/components/arnaq/shell";
import { introScript } from "@/design/app-intro-script";
import { I18nProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";
import { PullSync } from "./pull-sync";

/** The language comes from a cookie (request time), so it is read inside Suspense. */
async function Scoped({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <I18nProvider locale={locale}>
      <AppShell
        pullSync={
          <Suspense fallback={null}>
            <PullSync />
          </Suspense>
        }
      >
        {children}
      </AppShell>
    </I18nProvider>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <AppIntro />
      <Suspense fallback={<AppFrame />}>
        <Scoped>{children}</Scoped>
      </Suspense>
    </>
  );
}
