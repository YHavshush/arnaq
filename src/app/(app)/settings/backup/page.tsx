import { Download } from "lucide-react";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { RestoreBackup } from "@/components/arnaq/restore-backup";
import {
  CardTitle,
  HowItWorks,
  SettingsBack,
  SettingsCard,
} from "@/components/arnaq/settings-list";
import { getI18n } from "@/i18n/server";

const row =
  "active:bg-soft flex min-h-14 w-full items-center gap-3 px-4 text-[16px] transition-colors motion-reduce:transition-none";

export default async function BackupSettings() {
  const { t } = await getI18n();
  const s = t.ui.settings;
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={s.back} />
      <PageHeader title={s.backupTitle} />
      <SettingsCard>
        <a href="/api/export" download className={row}>
          <Download className="text-accent size-[18px] shrink-0" aria-hidden />
          <span className="flex-1">{s.backupFull}</span>
        </a>
        <a href="/api/export/csv" download className={row}>
          <Download className="text-accent size-[18px] shrink-0" aria-hidden />
          <span className="flex-1">{s.backupCsv}</span>
        </a>
        <HowItWorks title={s.backupHow}>
          <p>{s.backupBody}</p>
        </HowItWorks>
      </SettingsCard>
      <section className="mt-6" aria-labelledby="restore">
        <CardTitle id="restore">{s.restore.title}</CardTitle>
        <RestoreBackup />
      </section>
    </div>
  );
}
