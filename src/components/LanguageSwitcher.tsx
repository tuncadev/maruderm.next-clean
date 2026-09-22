"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

type LanguageSwitcherProps = {
  locale: Locale;
  labels: StorefrontDictionary["language"];
};

export default function LanguageSwitcher({ locale, labels }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const targetLocale: Locale = locale === "ru" ? "uk" : "ru";
  const targetPathname = localizePathname(pathname, targetLocale);
  const targetLabel = targetLocale === "uk"
    ? labels.switchToUkrainian
    : labels.switchToRussian;

  return (
    <a
      className="language-switcher"
      href={`${targetPathname}?lang=${targetLocale}`}
      aria-label={targetLabel}
      title={targetLabel}
    >
      {locale === "ru" ? (
        <span className="language-switcher__flag" aria-hidden="true" />
      ) : (
        <span className="language-switcher__text">{labels.switchAction}</span>
      )}
    </a>
  );
}
