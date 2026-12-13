import { eq } from "drizzle-orm";
import { Suspense } from "react";
import { schema } from "@/db";
import { LearnedShops } from "@/components/arnaq/learned-shops";
import { MoodSetter } from "@/components/arnaq/mood";
import { PageHeader, Section } from "@/components/arnaq/page-header";
import { RulesManager } from "@/components/arnaq/rules-manager";
import { SettingsBack } from "@/components/arnaq/settings-list";
import { SmartSettings } from "@/components/arnaq/smart-settings";
import { HeroSkeleton } from "@/components/arnaq/states";
import { getI18n } from "@/i18n/server";
import { requestTime } from "@/lib/api";
import { pageDb } from "@/lib/auth/request";
import { currentUser } from "@/lib/auth/session";
import { sortRules } from "@/lib/categories/categorise";
import { splitLabelKey } from "@/lib/smart/learned";
import { PROVIDERS } from "@/lib/smart/providers";
import { getSmartSettings, isEntitled } from "@/lib/smart/settings";
import { categoryLabel } from "@/lib/view/categories";

export default function CategorySettings() {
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
  const [rules, categories, labels, smart] = await pageDb(async (db) => [
    await db.select().from(schema.categorisationRules),
    await db.select().from(schema.categories).orderBy(schema.categories.sortOrder),
    await db.select().from(schema.merchantLabels).where(eq(schema.merchantLabels.source, "user")),
    await getSmartSettings(db),
  ]);
  const user = await currentUser();
  const name = new Map(categories.map((c) => [c.id, c.name]));
  return (
    <div className="fade-in">
      <MoodSetter mood="neutral" />
      <SettingsBack label={s.back} />
      <PageHeader title={s.categoriesTitle} />
      <Section title={s.learned.title} aside={s.learned.aside(labels.length)}>
        <LearnedShops
          shops={labels
            .filter((l) => l.categoryId !== null)
            .map((l) => {
              const { key, direction } = splitLabelKey(l.merchantKey);
              return {
                id: l.id,
                key,
                direction,
                categoryName: name.get(l.categoryId!) ?? "",
                categoryLabel: categoryLabel(name.get(l.categoryId!) ?? "", locale),
              };
            })}
        />
      </Section>
      <Section title={s.rules} aside={s.rulesAside(rules.length)}>
        <RulesManager
          rules={sortRules(rules).map((r) => ({
            id: r.id,
            pattern: r.pattern,
            priority: r.priority,
            categoryName: name.get(r.categoryId) ?? s.unknownCategory,
          }))}
          categories={categories.filter((c) => c.type === "expense" || c.type === "income")}
        />
      </Section>
      {/* Smart sorting has no provider yet: showing a consent flow for a feature that cannot run would only confuse. */}
      {Object.keys(PROVIDERS).length > 0 && (
        <Section title={s.smart.title}>
          <SmartSettings
            provider={smart.provider}
            entitled={isEntitled(user.id)}
            available={PROVIDERS.claude !== undefined}
          />
        </Section>
      )}
    </div>
  );
}
