import { Suspense } from "react";
import { IncomeTaxSettings, IncomeTaxYears } from "@/components/arnaq/income-tax-settings";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { CardTitle, SettingsBack } from "@/components/arnaq/settings-list";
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
      <p className="text-ink-muted -mt-2 mb-5 max-w-[52ch] px-1 text-[15px]">{it.lead}</p>
      <div className="grid gap-6">
        <section aria-labelledby="income-tax-years">
          <CardTitle id="income-tax-years">{it.yearsTitle}</CardTitle>
          <IncomeTaxYears years={years} thisYear={Number(todayIso().slice(0, 4))} />
        </section>
        <section aria-labelledby="income-tax-money">
          <CardTitle id="income-tax-money">{it.settingsTitle}</CardTitle>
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
