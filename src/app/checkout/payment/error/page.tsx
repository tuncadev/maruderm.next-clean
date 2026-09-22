import type { Metadata } from "next";
import PaymentResultPage from "@/components/checkout/PaymentResultPage";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { getPaymentResultCopy } from "@/lib/paymentResultCopy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "error");
  return createMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: localizePathname("/checkout/payment/error", locale), index: false });
}

export default async function PaymentErrorPage() {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "error");
  return <PaymentResultPage locale={locale} tone="error" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} primaryHref="/account#orders" primaryLabel={copy.primaryLabel} secondaryHref="/" secondaryLabel={copy.secondaryLabel} />;
}
