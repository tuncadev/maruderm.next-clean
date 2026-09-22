"use client";

import { useLocaleText } from "@/i18n/StorefrontI18nProvider";

export default function LoadingSkeleton() {
  const t = useLocaleText();
  return (
    <main className="loading-shell" aria-busy="true" aria-live="polite">
      <div className="loading-indicator">
        <span className="loading-indicator__mark" aria-hidden="true">m<span>·</span>d</span>
        <span className="loading-indicator__spinner" aria-hidden="true" />
        <span>{t("Завантажуємо…", "Загружаем…")}</span>
      </div>
    </main>
  );
}
