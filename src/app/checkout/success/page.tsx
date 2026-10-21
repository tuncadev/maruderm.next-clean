import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";
import PaymentResultPage from "@/components/checkout/PaymentResultPage";
import BankPaymentQr from "@/components/bank-details/BankPaymentQr";
import Link from "next/link";
import { parseOrderNumber, parsePaymentAmount } from "@/lib/payment-qr";
import { BANK_DETAILS_PATH, bankDetailsQuery } from "@/lib/routes";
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
  const bankOrderNumber = searchParams.payment === "bacs" ? parseOrderNumber(searchParams.orderNumber) : null;
  const bankAmount = bankOrderNumber ? parsePaymentAmount(searchParams.amount) : null;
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
    >
      {bankOrderNumber && (
        <div className="checkout-result__bank">
          <BankPaymentQr amount={bankAmount} orderNumber={bankOrderNumber} locale={locale} />
          <Link
            className="text-link"
            href={`${localizePathname(BANK_DETAILS_PATH, locale)}${bankDetailsQuery({ orderNumber: bankOrderNumber, amount: bankAmount ?? "" })}`}
          >
            {locale === "ru" ? "Все реквизиты для оплаты" : "Усі реквізити для оплати"}
          </Link>
        </div>
      )}
    </PaymentResultPage>
  );
}
