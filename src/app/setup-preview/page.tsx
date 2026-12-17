import { Suspense } from "react";
import { SetupPreview } from "@/components/arnaq/setup-preview";
import { I18nProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";

async function Scoped() {
  const locale = await getLocale();
  return (
    <I18nProvider locale={locale}>
      <SetupPreview />
    </I18nProvider>
  );
}

/** MOCK ONLY (branch claude/onboarding-mock): a clickable look at the first-run setup. Saves nothing. Not for main. */
export default function SetupPreviewPage() {
  return (
    <Suspense fallback={null}>
      <Scoped />
    </Suspense>
  );
}
