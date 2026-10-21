import type { Metadata } from "next";
import Link from "next/link";
import BankPaymentQr from "@/components/bank-details/BankPaymentQr";
import CopyValueButton from "@/components/bank-details/CopyValueButton";
import { bankDetailRows } from "@/lib/bank-details";
import { parseOrderNumber, parsePaymentAmount } from "@/lib/payment-qr";
import { BANK_DETAILS_PATH } from "@/lib/routes";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import "./bank-details.css";

// Shareable page for customers paying by bank transfer: public, but kept out of
// search engines (noindex, nofollow) and out of the sitemap on purpose.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return createMetadata({
    title: locale === "ru" ? "Реквизиты для оплаты — Maruderm" : "Реквізити для оплати — Maruderm",
    description: locale === "ru" ? "Банковские реквизиты Maruderm для оплаты заказа переводом." : "Банківські реквізити Maruderm для оплати замовлення переказом.",
    path: localizePathname(BANK_DETAILS_PATH, locale),
    index: false,
    follow: false,
  });
}

export default async function BankDetailsPage(props: PageProps<"/rekvizyty">) {
  const searchParams = await props.searchParams;
  const locale = await getRequestLocale();
  const orderNumber = parseOrderNumber(searchParams.order);
  const amount = parsePaymentAmount(searchParams.amount);
  const t = (ukrainian: string, russian: string) => locale === "ru" ? russian : ukrainian;
  const rows = bankDetailRows(locale);

  return (
    <main className="bank-details">
      <article className="shell">
        <p className="kicker">{t("Банківський переказ", "Банковский перевод")}</p>
        <h1>{t("Реквізити для оплати", "Реквизиты для оплаты")}</h1>
        <p>{t("Здійсніть оплату безпосередньо на наш банківський рахунок. Вкажіть номер замовлення в коментарі до платежу. Замовлення буде відправлено після надходження коштів.", "Оплатите заказ непосредственно на наш банковский счет. Укажите номер заказа в комментарии к платежу. Заказ будет отправлен после поступления средств.")}</p>
        {orderNumber && (
          <p className="bank-details__order">
            {t("Замовлення", "Заказ")} <strong>№ {orderNumber}</strong>
            {amount && <>{" · "}{t("сума до сплати", "сумма к оплате")} <strong>{amount} ₴</strong></>}
          </p>
        )}
        <dl className="bank-details__list">
          {rows.map((row) => (
            <div key={row.label} className="bank-details__row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
              <CopyValueButton value={row.value} label={t("Копіювати", "Копировать")} copiedLabel={t("Скопійовано", "Скопировано")} />
            </div>
          ))}
        </dl>
        <BankPaymentQr amount={amount} orderNumber={orderNumber} locale={locale} />
        <p>{t("Маєте питання щодо оплати?", "Есть вопросы по оплате?")} <Link href={localizePathname("/kontakty", locale)}>{t("Зв’яжіться з нами", "Свяжитесь с нами")}</Link>.</p>
      </article>
    </main>
  );
}
