"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { Locale } from "./config";
import type { StorefrontDictionary } from "./dictionaries/types";

type StorefrontI18nContextValue = {
  locale: Locale;
  dictionary: StorefrontDictionary;
};

const StorefrontI18nContext = createContext<StorefrontI18nContextValue | null>(null);

export function StorefrontI18nProvider({
  children,
  locale,
  dictionary,
}: StorefrontI18nContextValue & { children: ReactNode }) {
  return (
    <StorefrontI18nContext.Provider value={{ locale, dictionary }}>
      {children}
    </StorefrontI18nContext.Provider>
  );
}

export function useStorefrontI18n(): StorefrontI18nContextValue {
  const context = useContext(StorefrontI18nContext);

  if (!context) {
    throw new Error("useStorefrontI18n must be used within StorefrontI18nProvider");
  }

  return context;
}

export function useLocaleText(): (ukrainian: string, russian: string) => string {
  const { locale } = useStorefrontI18n();
  return useCallback((ukrainian: string, russian: string) => locale === "ru" ? russian : ukrainian, [locale]);
}
