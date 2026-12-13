import { Suspense } from "react";
import { IncomeTaxSettings, IncomeTaxYears } from "@/components/arnaq/income-tax-settings";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime, todayIso } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { getIncomeTaxSettings } from "@/lib/income-tax/settings";
import { getIncomeTaxYears } from "@/lib/income-tax/years";

export default function IncomeTaxSettingsPage() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requestTime();
  const { t } = await getI18n();
  const it = t.ui.incomeTax.settings;
  const [settings, years] = await pageDb(async (db) => [
    await getIncomeTaxSettings(db),
    await getIncomeTaxYears(db),
  ]);
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={t.ui.settings.back} />
      <PageHeader title={it.title} />
      <div className="grid gap-6">
        <section className="grid gap-2" aria-labelledby="income-tax-years">
          <h2
            id="income-tax-years"
            className="text-ink-muted px-2 text-[13px] font-semibold tracking-wide uppercase"
          >
            {it.yearsTitle}
          </h2>
          <IncomeTaxYears years={years} thisYear={Number(todayIso().slice(0, 4))} />
        </section>
        <section className="grid gap-2" aria-labelledby="income-tax-money">
          <h2
            id="income-tax-money"
            className="text-ink-muted px-2 text-[13px] font-semibold tracking-wide uppercase"
          >
            {it.settingsTitle}
          </h2>
          <IncomeTaxSettings
            on={settings.on}
            pocket={settings.pocket}
            potInSavings={settings.potInSavings}
          />
        </section>
      </div>
    </div>
  );
}
