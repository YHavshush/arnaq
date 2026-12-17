import { cookies } from "next/headers";
import { Suspense } from "react";
import { Setup } from "@/components/arnaq/setup";
import { I18nProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";
import { requestTime } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { canLoadSample } from "@/lib/sample/sample";
import { SETUP_RESUME_COOKIE } from "@/lib/setup/cookie";

export default function SetupPage({ searchParams }: PageProps<"/setup">) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

/** The first-run setup: a signed-in person's way in, before Today. Reachable again at any time. */
async function Content({ searchParams }: Pick<PageProps<"/setup">, "searchParams">) {
  await requestTime();
  const locale = await getLocale();
  const resumed = (await cookies()).has(SETUP_RESUME_COOKIE);
  const bank = (await searchParams).bank;
  const sampleAvailable = await pageDb((db) => canLoadSample(db));
  return (
    <I18nProvider locale={locale}>
      <Setup
        sampleAvailable={sampleAvailable}
        resumed={resumed}
        bankFailed={bank === "failed" || bank === "unavailable"}
      />
    </I18nProvider>
  );
}
