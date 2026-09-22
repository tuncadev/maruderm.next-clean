"use client";

import RecoveryMessage from "@/components/errors/RecoveryMessage";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

export default function StorefrontError() {
  const { locale } = useStorefrontI18n();
  return <main><RecoveryMessage locale={locale} page /></main>;
}
