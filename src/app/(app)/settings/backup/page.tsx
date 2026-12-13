import { Download } from "lucide-react";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader, Section } from "@/components/arnaq/page-header";
import { RestoreBackup } from "@/components/arnaq/restore-backup";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { getI18n } from "@/i18n/server";

const download =
  "glass inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold";

export default async function BackupSettings() {
  const { t } = await getI18n();
  const s = t.ui.settings;
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={s.back} />
      <PageHeader title={s.backupTitle} />
      <p className="text-ink-muted mb-3 max-w-[52ch] px-1 text-[15px]">{s.backupBody}</p>
      <div className="flex flex-wrap gap-3">
        <a href="/api/export" download className={download}>
          <Download className="size-4" /> {s.backupFull}
        </a>
        <a href="/api/export/csv" download className={download}>
          <Download className="size-4" /> {s.backupCsv}
        </a>
      </div>
      <Section title={s.restore.title}>
        <RestoreBackup />
      </Section>
    </div>
  );
}
