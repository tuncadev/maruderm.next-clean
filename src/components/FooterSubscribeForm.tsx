"use client";

import { useActionState } from "react";
import Link from "next/link";
import { subscribeAction, type SubscriptionState } from "@/app/actions/subscription";
import { ArrowIcon } from "@/components/icons";
import { TERMS_AND_PRIVACY_PATH } from "@/lib/routes";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

const initialState: SubscriptionState = {};
export default function FooterSubscribeForm() {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState);
  const successful = state.code === "pending_confirmation" || state.code === "already_subscribed";
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.subscription;
  const messages: Record<string, string> = {
    pending_confirmation: labels.pendingConfirmation,
    already_subscribed: labels.alreadySubscribed,
    invalid_email: labels.invalidEmail,
    consent_required: labels.consentRequired,
    rate_limited: labels.rateLimited,
    service_unavailable: labels.serviceUnavailable,
    provider_error: labels.providerError,
  };

  return (
    <form action={formAction} className="footer-subscribe__form">
      <div className="footer-subscribe__field">
        <label className="sr-only" htmlFor="footer-subscribe-email">Email</label>
        <input id="footer-subscribe-email" name="email" type="email" placeholder={labels.emailPlaceholder} autoComplete="email" required disabled={pending || successful} />
        <button type="submit" aria-label={labels.submitLabel} disabled={pending || successful}>
          {pending ? <span className="footer-subscribe__spinner" aria-hidden="true" /> : <ArrowIcon />}
        </button>
      </div>
      <label className="footer-subscribe__consent">
        <input type="checkbox" name="marketingConsent" value="yes" required disabled={pending || successful} />
        <span>{labels.consentPrefix} <Link href={localizePathname(TERMS_AND_PRIVACY_PATH, locale)}>{labels.consentLink}</Link>.</span>
      </label>
      <label className="footer-subscribe__honeypot" aria-hidden="true">{labels.honeypotLabel}<input name="company" tabIndex={-1} autoComplete="off" /></label>
      {state.code && <p className={successful ? "is-success" : "is-error"} role="status">{messages[state.code]}</p>}
    </form>
  );
}
