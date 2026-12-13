import { Suspense } from "react";
import { BtwClients, BtwSettings } from "@/components/arnaq/btw-settings";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { CardTitle, SettingsBack } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { getBtwClients } from "@/lib/btw/clients";
import { getBtwSettings } from "@/lib/btw/settings";

export default function BtwSettingsPage() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requestTime();
  const { t } = await getI18n();
  const b = t.ui.btw.settings;
  const [settings, clients] = await pageDb(async (db) => [
    await getBtwSettings(db),
    await getBtwClients(db),
  ]);
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={t.ui.settings.back} />
      <PageHeader title={b.title} />
      <p className="text-ink-muted -mt-2 mb-5 max-w-[52ch] px-1 text-[15px]">{b.lead}</p>
      <div className="grid gap-6">
        <section aria-labelledby="btw-clients">
          <CardTitle id="btw-clients">{b.clientsTitle}</CardTitle>
          <BtwClients clients={clients} />
        </section>
        <section aria-labelledby="btw-money">
          <CardTitle id="btw-money">{b.settingsTitle}</CardTitle>
          <BtwSettings pocket={settings.pocket} potInSavings={settings.potInSavings} />
        </section>
      </div>
    </div>
  );
}
