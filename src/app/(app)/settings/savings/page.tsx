import { Suspense } from "react";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader } from "@/components/arnaq/page-header";
import { SavingsGoal } from "@/components/arnaq/savings-goal";
import { SavingsProgress } from "@/components/arnaq/savings-progress";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { messages } from "@/i18n/messages";
import { requestTime, todayIso } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { getBtwSettings } from "@/lib/btw/settings";
import { goalSaved } from "@/lib/btw/pot";
import { getIncomeTaxSettings } from "@/lib/income-tax/settings";
import { getIncomeTaxYears } from "@/lib/income-tax/years";
import { getSavingsSettings } from "@/lib/savings/settings";
import { getSavingsSummary } from "@/lib/savings/summary";
import { formatter } from "@/lib/view/format";

export default function SavingsSettings() {
  return (
    <Suspense fallback={<HeroSkeleton screen="settings" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requestTime();
  const { locale, t } = await getI18n();
  const s = t.ui.settings;
  const [savingsSettings, savingsNow, btwSettings, incomeTaxSettings, incomeTaxYears] =
    await pageDb(async (db) => [
      await getSavingsSettings(db),
      await getSavingsSummary(db, { today: todayIso() }),
      await getBtwSettings(db),
      await getIncomeTaxSettings(db),
      await getIncomeTaxYears(db),
    ]);
  const tiles = messages[locale].view.overzicht.tiles.sparen;
  const { euro } = formatter(locale);
  const goal = savingsSettings.goal;
  // The BTW pot inside the savings is owed, not goal money (see goalSaved).
  const forGoal = goalSaved(savingsNow);
  const reached = goal !== null && forGoal >= goal;
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={s.back} />
      <PageHeader title={s.savings.title} />
      <p className="text-ink-muted -mt-2 mb-5 max-w-[52ch] px-1 text-[15px]">{s.savings.lead}</p>
      {goal !== null && (
        <SavingsProgress
          variant="card"
          toGo={s.savings.toGo(euro(Math.max(goal - forGoal, 0)))}
          className="mb-3"
          label={s.savings.title}
          word={reached ? tiles.wordReached : tiles.wordUnderway}
          sub={tiles.subOf(euro(forGoal), euro(goal))}
          saved={forGoal}
          target={goal}
          tone={reached ? "good" : "accent"}
        />
      )}
      <SavingsGoal
        goal={savingsSettings.goal}
        start={savingsSettings.start}
        anchor={savingsSettings.anchor}
        anchorDate={savingsSettings.anchorDate}
      />
      {btwSettings.potInSavings && (
        <p className="text-ink-muted mt-4 max-w-[56ch] px-1 text-[14px]">{s.savings.potNote}</p>
      )}
      {incomeTaxSettings.potInSavings && incomeTaxYears.length > 0 && (
        <p className="text-ink-muted mt-2 max-w-[56ch] px-1 text-[14px]">
          {s.savings.incomeTaxPotNote}
        </p>
      )}
    </div>
  );
}
