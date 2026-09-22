"use client";

import { useConsent } from "@/components/consent/ConsentProvider";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

export default function CookieSettingsButton() {
  const { openPreferences } = useConsent();
  const { dictionary } = useStorefrontI18n();
  return <button className="footer-cookie-settings" type="button" onClick={openPreferences}>{dictionary.ui.cookieSettings}</button>;
}
