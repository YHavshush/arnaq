"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore, useTransition } from "react";
import { THEME_CHOICES, applyTheme, readTheme, subscribeTheme } from "@/design/theme-client";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/i18n/config";
import { rememberLocale, useI18n } from "@/i18n/client";
import { SettingsRow } from "./settings-list";

const segment = (on: boolean) =>
  `min-h-10 rounded-full px-3 text-[14px] transition-colors motion-reduce:transition-none ${
    on ? "bg-surface text-ink font-semibold shadow-sm" : "text-ink-muted"
  }`;

/** Language and theme, as two rows of the settings list with a segmented choice each. */
export function AppearanceSettings() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "system" as const);

  function chooseLocale(next: Locale) {
    if (next === locale) return;
    rememberLocale(next);
    startTransition(() => router.refresh());
  }

  return (
    <>
      <SettingsRow label={t.ui.language.group}>
        <div
          className="bg-soft flex rounded-full p-1"
          role="radiogroup"
          aria-label={t.ui.language.group}
        >
          {LOCALES.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={locale === value}
              onClick={() => chooseLocale(value)}
              className={segment(locale === value)}
            >
              {LOCALE_LABEL[value]}
            </button>
          ))}
        </div>
      </SettingsRow>
      <SettingsRow label={t.ui.theme.group}>
        <div
          className="bg-soft flex rounded-full p-1"
          role="radiogroup"
          aria-label={t.ui.theme.group}
        >
          {THEME_CHOICES.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              onClick={() => applyTheme(value)}
              className={segment(theme === value)}
            >
              {t.ui.theme[value]}
            </button>
          ))}
        </div>
      </SettingsRow>
    </>
  );
}
