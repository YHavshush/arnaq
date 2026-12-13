import { EraseData } from "@/components/arnaq/erase-data";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { getI18n } from "@/i18n/server";

export default async function DeleteSettings() {
  const { t } = await getI18n();
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={t.ui.settings.back} />
      <PageHeader title={t.ui.settings.erase.title} />
      <EraseData />
    </div>
  );
}
