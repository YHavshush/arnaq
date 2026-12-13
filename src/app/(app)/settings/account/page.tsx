import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/arnaq/auth-forms";
import { GhostButton } from "@/components/arnaq/form";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader, Section } from "@/components/arnaq/page-header";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { currentUser } from "@/lib/auth/session";

export default function AccountSettings() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requestTime();
  const { t } = await getI18n();
  await pageDb(async () => null); // sends anyone signed out to the login, like every other screen
  const user = await currentUser();
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={t.ui.settings.back} />
      <PageHeader title={t.auth.account.title} />
      <div className="glass flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="min-w-0 text-[15px] break-words">
          {user.email ? t.auth.account.signedInAs(user.email) : t.auth.account.signedIn}
        </p>
        <form action="/auth/logout" method="post">
          <GhostButton type="submit">{t.auth.account.signOut}</GhostButton>
        </form>
      </div>
      <Section title={t.auth.change.title}>
        <div className="glass p-4">
          <ChangePasswordForm />
        </div>
      </Section>
    </div>
  );
}
