import type { Metadata } from "next";
import PaymentResultPage from "@/components/checkout/PaymentResultPage";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { getPaymentResultCopy } from "@/lib/paymentResultCopy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "declined");
  return createMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: localizePathname("/checkout/payment/declined", locale), index: false });
}

export default async function PaymentDeclinedPage() {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "declined");
  return <PaymentResultPage locale={locale} tone="declined" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} primaryHref="/checkout" primaryLabel={copy.primaryLabel} secondaryHref="/catalog" secondaryLabel={copy.secondaryLabel} />;
}
