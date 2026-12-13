import { Suspense } from "react";
import { BtwClients, BtwSettings } from "@/components/arnaq/btw-settings";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { SettingsBack } from "@/components/arnaq/settings-list";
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
      <div className="grid gap-6">
        <section className="grid gap-2" aria-labelledby="btw-clients">
          <h2
            id="btw-clients"
            className="text-ink-muted px-2 text-[13px] font-semibold tracking-wide uppercase"
          >
            {b.clientsTitle}
          </h2>
          <BtwClients clients={clients} />
        </section>
        <section className="grid gap-2" aria-labelledby="btw-money">
          <h2
            id="btw-money"
            className="text-ink-muted px-2 text-[13px] font-semibold tracking-wide uppercase"
          >
            {b.settingsTitle}
          </h2>
          <BtwSettings pocket={settings.pocket} potInSavings={settings.potInSavings} />
        </section>
      </div>
    </div>
  );
}
