"use client";

import { useSyncExternalStore } from "react";
import RecoveryMessage from "@/components/errors/RecoveryMessage";
import { getPathnameLocale } from "@/i18n/pathname";

const subscribe = () => () => {};
const getLocale = () => getPathnameLocale(window.location.pathname);
const getServerLocale = () => "uk" as const;

// The root layout (including its locale provider and global CSS) is unavailable.
export default function GlobalError() {
  const locale = useSyncExternalStore(subscribe, getLocale, getServerLocale);
  return (
    <html lang={locale}>
      <body style={{ margin: 0, background: "#fff" }}>
        <title>Maruderm</title>
        <main><RecoveryMessage locale={locale} page /></main>
      </body>
    </html>
  );
}
