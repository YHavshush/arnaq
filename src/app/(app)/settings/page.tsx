import { eq } from "drizzle-orm";
import {
  Archive,
  Building2,
  ChevronRight,
  Landmark,
  PiggyBank,
  Receipt,
  RotateCcw,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { schema } from "@/db";
import { pageDb } from "@/lib/auth/request";
import { currentUser } from "@/lib/auth/session";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { AppearanceSettings } from "@/components/arnaq/appearance-settings";
import { SettingsGroup, SettingsLink } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { sourceUrl } from "@/lib/operator";
import { requestTime, todayIso } from "@/lib/api";
import { listConnections } from "@/lib/banking/connections";
import { getBtwClients } from "@/lib/btw/clients";
import { goalSaved } from "@/lib/btw/pot";
import { getIncomeTaxSettings } from "@/lib/income-tax/settings";
import { getIncomeTaxYears } from "@/lib/income-tax/years";
import { getSavingsSettings } from "@/lib/savings/settings";
import { getSavingsSummary } from "@/lib/savings/summary";
import { formatter } from "@/lib/view/format";

export default function SettingsPage() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

/** The settings home: one list, each row says what it is set to now and opens its own screen. */
async function Content() {
  await requestTime();
  const { locale, t } = await getI18n();
  const s = t.ui.settings;
  const v = s.values;
  const [savings, savingsNow, clients, incomeTax, years, links, learned] = await pageDb(
    async (db) => [
      await getSavingsSettings(db),
      await getSavingsSummary(db, { today: todayIso() }),
      await getBtwClients(db),
      await getIncomeTaxSettings(db),
      await getIncomeTaxYears(db),
      await listConnections(db),
      await db
        .select({ id: schema.merchantLabels.id })
        .from(schema.merchantLabels)
        .where(eq(schema.merchantLabels.source, "user")),
    ],
  );
  const user = await currentUser(); // pageDb above already sent anyone signed out to the login
  const { euro } = formatter(locale);
  const goal = savings.goal;
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <PageHeader title={s.title} />

      <ul className="glass overflow-hidden">
        <li>
          <Link
            href="/settings/account"
            className="active:bg-soft flex min-h-16 items-center gap-3 px-4 py-3 transition-colors motion-reduce:transition-none"
          >
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-full text-lg font-bold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--ring-accent-from), var(--ring-accent-to))",
              }}
            >
              {(user.email ?? "?").slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-semibold">
                {user.email ?? t.auth.account.signedIn}
              </span>
              <span className="text-ink-muted block text-[13px]">{s.rows.account}</span>
            </span>
            <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-60" aria-hidden />
          </Link>
        </li>
      </ul>

      <SettingsGroup title={s.groups.money}>
        <SettingsLink
          href="/settings/savings"
          icon={PiggyBank}
          chip="mint"
          label={s.rows.savings}
          value={goal === null ? v.noGoal : v.goalOf(euro(goalSaved(savingsNow)), euro(goal))}
        />
        <SettingsLink
          href="/settings/btw"
          icon={Receipt}
          chip="sky"
          label={t.ui.btw.settings.title}
          value={clients.length > 0 ? v.clients(clients.length) : v.off}
        />
        <SettingsLink
          href="/settings/income-tax"
          icon={Landmark}
          chip="peach"
          label={t.ui.incomeTax.settings.title}
          value={incomeTax.on && years.length > 0 ? v.years(years.length) : v.off}
        />
      </SettingsGroup>

      <SettingsGroup title={s.groups.data}>
        <SettingsLink
          href="/settings/banks"
          icon={Building2}
          chip="lavender"
          label={s.rows.banks}
          value={links.length > 0 ? v.linked(links.length) : undefined}
        />
        <SettingsLink
          href="/settings/categories"
          icon={Tags}
          chip="yellow"
          label={s.rows.categories}
          value={learned.length > 0 ? v.learned(learned.length) : undefined}
        />
        <SettingsLink href="/settings/backup" icon={Archive} chip="gray" label={s.rows.backup} />
        <SettingsLink href="/setup" icon={RotateCcw} chip="gray" label={s.rows.setup} />
      </SettingsGroup>

      <SettingsGroup title={s.groups.app}>
        <AppearanceSettings />
      </SettingsGroup>

      <SettingsGroup>
        <li>
          <form action="/auth/logout" method="post">
            <button
              type="submit"
              className="active:bg-soft flex min-h-14 w-full items-center px-4 text-left text-[16px] transition-colors motion-reduce:transition-none"
            >
              {t.auth.account.signOut}
            </button>
          </form>
        </li>
        <SettingsLink href="/settings/delete" label={s.rows.erase} danger />
      </SettingsGroup>

      <footer className="text-ink-muted flex flex-wrap justify-center gap-x-4 gap-y-1 px-1 pt-8 text-[13px]">
        <Link href="/privacy" className="tap underline underline-offset-4">
          {t.legal.privacyLink}
        </Link>
        <Link href="/terms" className="tap underline underline-offset-4">
          {t.legal.termsLink}
        </Link>
        <a
          href={sourceUrl()}
          className="tap underline underline-offset-4"
          rel="noopener noreferrer"
        >
          {t.legal.sourceLink}
        </a>
      </footer>
    </div>
  );
}
