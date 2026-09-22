import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import PaymentResultPage from "@/components/checkout/PaymentResultPage";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { getPaymentResultCopy } from "@/lib/paymentResultCopy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale(); const copy = getPaymentResultCopy(locale, "thankYou");
  return createMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: localizePathname("/checkout/success", locale), index: false });
}

export default async function CheckoutSuccessPage(props: PageProps<"/checkout/success">) {
  const searchParams = await props.searchParams;
  const locale = await getRequestLocale();
  const copy = getPaymentResultCopy(locale, "thankYou");
  const orderNumber = typeof searchParams.orderNumber === "string" ? searchParams.orderNumber : "";
  return (
    <PaymentResultPage
      tone="thank-you"
      locale={locale}
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      detail={orderNumber ? `${locale === "ru" ? "Номер заказа" : "Номер замовлення"}: № ${orderNumber}` : undefined}
      primaryHref="/catalog"
      primaryLabel={copy.primaryLabel}
    />
  );
}
