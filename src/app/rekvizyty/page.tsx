import type { Metadata } from "next";
import Link from "next/link";
import CopyValueButton from "@/components/bank-details/CopyValueButton";
import { getBacsAccount } from "@/lib/payment";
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

export default async function BankDetailsPage() {
  const locale = await getRequestLocale();
  const t = (ukrainian: string, russian: string) => locale === "ru" ? russian : ukrainian;
  const account = await getBacsAccount();
  const rows = account ? [
    { label: t("Отримувач", "Получатель"), value: account.accountName },
    { label: "IBAN", value: account.iban },
    { label: t("Банк", "Банк"), value: account.bankName },
    { label: t("Номер рахунку", "Номер счета"), value: account.accountNumber },
  ].filter((row) => row.value.trim() !== "") : [];

  return (
    <main className="bank-details">
      <article className="shell">
        <p className="kicker">{t("Банківський переказ", "Банковский перевод")}</p>
        <h1>{t("Реквізити для оплати", "Реквизиты для оплаты")}</h1>
        {rows.length > 0 ? (
          <>
            <p>{t("Перекажіть точну суму замовлення за реквізитами нижче. У призначенні платежу вкажіть номер замовлення.", "Переведите точную сумму заказа по реквизитам ниже. В назначении платежа укажите номер заказа.")}</p>
            <dl className="bank-details__list">
              {rows.map((row) => (
                <div key={row.label} className="bank-details__row">
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                  <CopyValueButton value={row.value} label={t("Копіювати", "Копировать")} copiedLabel={t("Скопійовано", "Скопировано")} />
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p role="alert">{t("Реквізити тимчасово недоступні. Будь ласка, зверніться до нас, перш ніж переказувати кошти.", "Реквизиты временно недоступны. Пожалуйста, свяжитесь с нами, прежде чем переводить средства.")}</p>
        )}
        <p>{t("Маєте питання щодо оплати?", "Есть вопросы по оплате?")} <Link href={localizePathname("/kontakty", locale)}>{t("Зв’яжіться з нами", "Свяжитесь с нами")}</Link>.</p>
      </article>
    </main>
  );
}
