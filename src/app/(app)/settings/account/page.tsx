import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/arnaq/auth-forms";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { CardTitle, SettingsBack, SettingsCard } from "@/components/arnaq/settings-list";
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
      <SettingsCard>
        <p className="min-h-14 px-4 py-4 text-[16px] break-words">
          {user.email ? t.auth.account.signedInAs(user.email) : t.auth.account.signedIn}
        </p>
        <form action="/auth/logout" method="post">
          <button
            type="submit"
            className="text-accent active:bg-soft flex min-h-14 w-full items-center px-4 text-left text-[16px] font-semibold transition-colors motion-reduce:transition-none"
          >
            {t.auth.account.signOut}
          </button>
        </form>
      </SettingsCard>
      <section className="mt-6" aria-labelledby="change-password">
        <CardTitle id="change-password">{t.auth.change.title}</CardTitle>
        <div className="glass p-4">
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}
