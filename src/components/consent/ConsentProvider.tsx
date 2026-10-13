"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  DEFAULT_CONSENT,
  parseConsent,
  serializeConsent,
  type ConsentChoices,
} from "@/lib/consent";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import { revokeMetaConsent } from "@/lib/metaPixel";

type ConsentContextValue = {
  choices: ConsentChoices;
  decided: boolean;
  openPreferences: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);
const OPTIONAL_STORAGE_KEYS = ["maruderm-wishlist", "maruderm-recently-viewed"];

function readCookie(): string | undefined {
  return document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.ui;
  const [choices, setChoices] = useState<ConsentChoices>(DEFAULT_CONSENT);
  const [decided, setDecided] = useState(true);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [draft, setDraft] = useState<ConsentChoices>(DEFAULT_CONSENT);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const record = parseConsent(readCookie());
      setChoices(record ?? DEFAULT_CONSENT);
      setDraft(record ?? DEFAULT_CONSENT);
      setDecided(Boolean(record));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!preferencesOpen) return;
    dialogRef.current?.querySelector<HTMLElement>("button, input")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreferencesOpen(false);
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>("button, input, a")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [preferencesOpen]);

  const save = useCallback((next: ConsentChoices) => {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${serializeConsent(next)}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
    if (!next.marketing) revokeMetaConsent();
    if (!next.functional) OPTIONAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    setChoices(next);
    setDraft(next);
    setDecided(true);
    setPreferencesOpen(false);
    window.dispatchEvent(new CustomEvent("maruderm:consent", { detail: next }));
  }, []);

  const acceptAll = () => save({ necessary: true, functional: true, analytics: true, marketing: true });
  const rejectOptional = () => save(DEFAULT_CONSENT);
  const openPreferences = useCallback(() => {
    setDraft(choices);
    setPreferencesOpen(true);
  }, [choices]);

  return (
    <ConsentContext.Provider value={{ choices, decided, openPreferences }}>
      {children}
      {!decided && (
        <section className="consent-banner" aria-label={labels.cookieSettings} aria-live="polite">
          <div>
            <strong>{labels.privacyRespect}</strong>
            <p>
              {labels.cookieSummary} <Link href={localizePathname("/polityka-cookie", locale)}>{labels.details}</Link>
            </p>
          </div>
          <div className="consent-banner__actions">
            <button type="button" onClick={acceptAll}>{labels.acceptAll}</button>
            <button type="button" onClick={rejectOptional}>{labels.rejectOptional}</button>
            <button type="button" onClick={openPreferences}>{labels.customize}</button>
          </div>
        </section>
      )}
      {preferencesOpen && (
        <div className="consent-dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreferencesOpen(false);
        }}>
          <div className="consent-dialog" role="dialog" aria-modal="true" aria-labelledby="consent-title" ref={dialogRef}>
            <button className="consent-dialog__close" type="button" onClick={() => setPreferencesOpen(false)} aria-label={labels.close}>×</button>
            <h2 id="consent-title">{labels.cookieSettings}</h2>
            <p>{labels.chooseCookieCategories}</p>
            <label><span><strong>{labels.necessary}</strong><small>{labels.necessaryDescription}</small></span><input type="checkbox" checked disabled /></label>
            {(["functional", "analytics", "marketing"] as const).map((category) => (
              <label key={category}>
                <span>
                  <strong>{{ functional: labels.functional, analytics: labels.analytics, marketing: labels.marketing }[category]}</strong>
                  <small>{{ functional: labels.functionalDescription, analytics: labels.analyticsDescription, marketing: labels.marketingDescription }[category]}</small>
                </span>
                <input type="checkbox" checked={draft[category]} onChange={(event) => setDraft((current) => ({ ...current, [category]: event.target.checked }))} />
              </label>
            ))}
            <div className="consent-dialog__actions">
              <button type="button" onClick={() => save(draft)}>{labels.saveChoice}</button>
              <button type="button" onClick={rejectOptional}>{labels.rejectOptional}</button>
            </div>
          </div>
        </div>
      )}
    </ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const context = useContext(ConsentContext);
  if (!context) throw new Error("useConsent must be used within ConsentProvider");
  return context;
}
