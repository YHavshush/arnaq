import { Suspense } from "react";
import { BankConnections } from "@/components/arnaq/bank-connections";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { listConnections } from "@/lib/banking/connections";
import { bankingStatus } from "@/lib/banking/enable-banking";

export default function BankSettings() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requestTime();
  const { t } = await getI18n();
  const links = await pageDb((db) => listConnections(db));
  // Asked after the database work, so no connection is held while Enable Banking answers (cached after the first time).
  const banking = await bankingStatus();
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={t.ui.settings.back} />
      <PageHeader title={t.ui.banking.title} />
      <BankConnections availability={banking.state} connections={links} />
    </div>
  );
}
