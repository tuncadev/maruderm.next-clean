import type { Metadata } from "next";
import PaymentResultPage from "@/components/checkout/PaymentResultPage";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { getPaymentResultCopy } from "@/lib/paymentResultCopy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "success");
  return createMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: localizePathname("/checkout/payment/success", locale), index: false });
}

export default async function PaymentSuccessPage() {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "success");
  return <PaymentResultPage locale={locale} tone="success" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} primaryHref="/catalog" primaryLabel={copy.primaryLabel} />;
}
