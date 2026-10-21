import type { ReactNode } from "react";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

type PaymentResultTone = "success" | "declined" | "error" | "thank-you";

type PaymentResultPageProps = {
  tone: PaymentResultTone;
  eyebrow: string;
  title: string;
  description: string;
  detail?: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  locale: Locale;
  children?: ReactNode;
};

export default function PaymentResultPage({
  tone,
  eyebrow,
  title,
  description,
  detail,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  locale,
  children,
}: PaymentResultPageProps) {
  return (
    <main className={`checkout-success checkout-result checkout-result--${tone}`}>
      <div className="shell checkout-success__shell">
        <div className="checkout-success__card">
          <span className="kicker">{eyebrow}</span>
          {tone === "success" || tone === "thank-you" ? (
            <span className="checkout-success__icon" aria-hidden="true"><CheckIcon /></span>
          ) : (
            <span className="checkout-success__icon checkout-result__status-icon" aria-hidden="true">
              {tone === "declined" ? "!" : "?"}
            </span>
          )}
          <h1>{title}</h1>
          <p>{description}</p>
          {detail && <p className="checkout-result__detail">{detail}</p>}
          {children}
          <div className="checkout-result__actions">
            <Link className="button button--dark" href={localizePathname(primaryHref, locale)}>{primaryLabel}</Link>
            {secondaryHref && secondaryLabel && (
              <Link className="text-link" href={localizePathname(secondaryHref, locale)}>{secondaryLabel}</Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
