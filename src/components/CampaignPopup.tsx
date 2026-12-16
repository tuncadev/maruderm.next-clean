"use client";

import { useEffect, useRef, useState } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import FooterSubscribeForm from "@/components/FooterSubscribeForm";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

const homeCampaigns = {
  uk: { eyebrow: "OPENING SALE · МИ ВІДКРИЛИСЯ", title: "Мінімальні ціни на весь доступний догляд.", description: "Святкуємо відкриття Maruderm в Україні: у середньому ти заощаджуєш 55 грн на продукті. Без промокоду — ціни вже знижено.", stat: "до 80 грн", label: "максимальна · у середньому 55 грн", video: "section-clean-skin.webm" },
  ru: { eyebrow: "OPENING SALE · МЫ ОТКРЫЛИСЬ", title: "Минимальные цены на весь доступный уход.", description: "Празднуем открытие Maruderm в Украине: в среднем вы экономите 55 грн на продукте. Без промокода — цены уже снижены.", stat: "до 80 грн", label: "максимальная · в среднем 55 грн", video: "section-clean-skin.webm" },
};

const INACTIVITY_DELAY_MS = 5_000;
const LAST_SHOWN_STORAGE_KEY = "maruderm-campaign:home:last-shown";
const CAMPAIGN_COOLDOWN_MS = 52 * 60 * 60 * 1_000;
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;

export default function CampaignPopup() {
  const { locale, dictionary } = useStorefrontI18n();
  const { choices } = useConsent();
  const campaign = homeCampaigns[locale];
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!choices.marketing) return;

    const lastShown = Number(localStorage.getItem(LAST_SHOWN_STORAGE_KEY) ?? 0);
    if (Date.now() - lastShown < CAMPAIGN_COOLDOWN_MS) return;

    let timer = 0;

    const stopListening = () => {
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, restartTimer));
    };

    const showPopup = () => {
      if (document.querySelector("dialog[open], [data-holiday-dropin]")) {
        restartTimer();
        return;
      }
      stopListening();
      localStorage.setItem(LAST_SHOWN_STORAGE_KEY, String(Date.now()));
      setOpen(true);
    };

    function restartTimer() {
      window.clearTimeout(timer);
      timer = window.setTimeout(showPopup, INACTIVITY_DELAY_MS);
    }

    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, restartTimer, { passive: true }));
    restartTimer();

    return () => {
      window.clearTimeout(timer);
      stopListening();
    };
  }, [choices.marketing]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!choices.marketing || !open) return null;

  return (
    <div className="campaign-modal" role="dialog" aria-modal="true" aria-labelledby="campaign-title">
      <button className="campaign-modal__backdrop" type="button" aria-label={dictionary.ui.closeOffer} onClick={() => setOpen(false)} />
      <section className="campaign-modal__dialog">
        <div className="campaign-modal__media">
          <video muted loop playsInline autoPlay src={`/media/themes/maruderm/assets/campaign-popup/videos/${campaign.video}`} />
          <div><strong>{campaign.stat}</strong><span>{campaign.label}</span></div>
        </div>
        <div className="campaign-modal__content">
          <button ref={closeRef} className="campaign-modal__close" type="button" onClick={() => setOpen(false)} aria-label={dictionary.ui.close}>×</button>
          <span>{campaign.eyebrow}</span>
          <h2 id="campaign-title">{campaign.title}</h2>
          <p>{campaign.description}</p>
          <FooterSubscribeForm />
        </div>
      </section>
    </div>
  );
}
