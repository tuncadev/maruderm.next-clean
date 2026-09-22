"use client";

import type { Locale } from "@/i18n/config";
import { storefrontErrorCopy } from "@/lib/storefrontError";
import styles from "./recovery.module.css";

export default function RecoveryMessage({ locale, page = false }: { locale: Locale; page?: boolean }) {
  const copy = storefrontErrorCopy[locale];
  return (
    <section className={page ? styles.page : styles.inline} role="alert">
      {page && <h1>{copy.title}</h1>}
      <p>{copy.message}</p>
      <button className={styles.reload} type="button" onClick={() => window.location.reload()}>
        {copy.reload}
      </button>
    </section>
  );
}
