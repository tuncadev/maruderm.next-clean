import Link from "next/link";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { LOCALE_DEFINITIONS } from "@/i18n/config";
import { BANK_RECIPIENT } from "@/lib/bank-details";
import { SELLER_CONTACT, SELLER_LEGAL_ADDRESS, SELLER_PAGE_PATH, sellerOperatingAddress } from "@/lib/seller";
import { JsonLd, SITE_URL, absoluteUrl, breadcrumbSchema, createMetadata, shopSchemaForLocale } from "@/lib/seo";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return createMetadata({
    title: locale === "ru" ? "О продавце — Maruderm Украина" : "Про продавця — Maruderm Україна",
    description: locale === "ru"
      ? "Продавец Maruderm в Украине: юридические сведения, адреса, контакты поддержки, условия доставки и возврата."
      : "Продавець Maruderm в Україні: юридичні відомості, адреси, контакти підтримки, умови доставки та повернення.",
    path: localizePathname(SELLER_PAGE_PATH, locale),
  });
}

export default async function SellerPage() {
  const locale = await getRequestLocale();
  const t = (uk: string, ru: string) => locale === "ru" ? ru : uk;
  const path = localizePathname(SELLER_PAGE_PATH, locale);
  const address = sellerOperatingAddress(locale);
  const title = t("Про продавця", "О продавце");
  const sections = [
    { id: "seller", title: t("Хто продає товари", "Кто продает товары") },
    { id: "addresses", title: t("Адреси продавця", "Адреса продавца") },
    { id: "support", title: t("Підтримка покупців", "Поддержка покупателей") },
    { id: "policies", title: t("Доставка, оплата та повернення", "Доставка, оплата и возврат") },
  ];

  return (
    <div className="legal-page">
      <JsonLd data={[
        shopSchemaForLocale(locale),
        {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${absoluteUrl(path)}#webpage`,
          name: title,
          url: absoluteUrl(path),
          inLanguage: LOCALE_DEFINITIONS[locale].htmlLang,
          about: { "@id": `${SITE_URL}/#store` },
          isPartOf: { "@id": `${SITE_URL}/#website` },
        },
        breadcrumbSchema([
          { name: t("Головна", "Главная"), path: localizePathname("/", locale) },
          { name: title, path },
        ]),
      ]} />
      <main>
        <section className="legal-hero" aria-labelledby="seller-title">
          <div className="shell">
            <nav className="breadcrumbs legal-hero__breadcrumbs" aria-label={t("Навігаційний ланцюжок", "Навигационная цепочка")}>
              <Link href={localizePathname("/", locale)}>{t("Головна", "Главная")}</Link><span>/</span><span>{title}</span>
            </nav>
            <div className="legal-hero__content">
              <span className="kicker">Maruderm {t("Україна", "Украина")}</span>
              <h1 id="seller-title">{title}</h1>
              <p className="legal-hero__description">{t("Юридичні відомості продавця та корисні контакти для вашого замовлення.", "Юридические сведения продавца и полезные контакты для вашего заказа.")}</p>
            </div>
          </div>
        </section>
        <section className="legal-document">
          <div className="shell legal-document__layout">
            <aside className="legal-document__sidebar">
              <div className="legal-document__sidebar-inner">
                <p className="legal-document__nav-label">{t("На цій сторінці", "На этой странице")}</p>
                <nav className="legal-document__nav" aria-label={t("Розділи сторінки", "Разделы страницы")}>
                  {sections.map((section, i) => <a key={section.id} href={`#${section.id}`}><span>0{i + 1}</span>{section.title}</a>)}
                </nav>
              </div>
            </aside>
            <article className="legal-document__content" aria-label={title}>
              <section className="legal-section" id="seller" aria-labelledby="seller-heading">
                <header className="legal-section__heading"><span aria-hidden="true">01</span><h2 id="seller-heading">{sections[0].title}</h2></header>
                <div className="legal-section__body">
                  <p>{t("Продавець товарів інтернет-магазину Maruderm в Україні —", "Продавец товаров интернет-магазина Maruderm в Украине —")} <strong>{BANK_RECIPIENT.name}</strong>.</p>
                  <p>{t("Код ЄДРПОУ", "Код ЕГРПОУ")}: {BANK_RECIPIENT.edrpou}.</p>
                  <p>{t("Повні юридичні відомості та умови договору наведено в", "Полные юридические сведения и условия договора приведены в")} <Link href={`${localizePathname("/public-offer", locale)}#seller-information`}>{t("публічній оферті", "публичной оферте")}</Link>.</p>
                  <p>{t("Відомості про статус продавця як дистриб’ютора та імпортера наведено в", "Сведения о статусе продавца как дистрибьютора и импортера приведены в")} <Link href={`${localizePathname("/public-offer", locale)}#seller-status`}>{t("розділі 6 публічної оферти", "разделе 6 публичной оферты")}</Link>.</p>
                </div>
              </section>
              <section className="legal-section" id="addresses" aria-labelledby="addresses-heading">
                <header className="legal-section__heading"><span aria-hidden="true">02</span><h2 id="addresses-heading">{sections[1].title}</h2></header>
                <div className="legal-section__body">
                  <p><strong>{t("Юридична адреса", "Юридический адрес")}:</strong><br />{SELLER_LEGAL_ADDRESS[locale]}.</p>
                  <p><strong>{t("Фактична адреса", "Фактический адрес")}:</strong><br />{address.postalCode}, {t("Україна", "Украина")}, {address.addressRegion}, {t("с.", "с.")} {address.addressLocality}, {address.streetAddress}.</p>
                  <p>{t("Перед надсиланням повернення погодьте адресу та спосіб відправлення зі службою підтримки.", "Перед отправкой возврата согласуйте адрес и способ отправления со службой поддержки.")}</p>
                </div>
              </section>
              <section className="legal-section" id="support" aria-labelledby="support-heading">
                <header className="legal-section__heading"><span aria-hidden="true">03</span><h2 id="support-heading">{sections[2].title}</h2></header>
                <div className="legal-section__body">
                  <address className="legal-section__contact">
                    <p>{t("Телефон", "Телефон")}: <a href={`tel:${SELLER_CONTACT.telephone}`}>{SELLER_CONTACT.displayTelephone}</a></p>
                    <p>{t("Електронна пошта", "Электронная почта")}: <a href={`mailto:${SELLER_CONTACT.email}`}>{SELLER_CONTACT.email}</a></p>
                  </address>
                  <p>{t("У зверненні щодо покупки вкажіть номер замовлення. Додаткову інформацію знайдете на", "В обращении о покупке укажите номер заказа. Дополнительную информацию найдете на")} <Link href={localizePathname("/kontakty", locale)}>{t("сторінці контактів", "странице контактов")}</Link>.</p>
                </div>
              </section>
              <section className="legal-section" id="policies" aria-labelledby="policies-heading">
                <header className="legal-section__heading"><span aria-hidden="true">04</span><h2 id="policies-heading">{sections[3].title}</h2></header>
                <div className="legal-section__body">
                  <ul>
                    <li><Link href={localizePathname("/dostavka-i-oplata", locale)}>{t("Доставка й оплата", "Доставка и оплата")}</Link> — {t("обробка замовлення, способи доставки й оплати.", "обработка заказа, способы доставки и оплаты.")}</li>
                    <li><Link href={localizePathname("/povernennya", locale)}>{t("Повернення", "Возврат")}</Link> — {t("порядок звернення та узгодження повернення.", "порядок обращения и согласования возврата.")}</li>
                    <li><Link href={localizePathname("/public-offer", locale)}>{t("Публічна оферта", "Публичная оферта")}</Link> — {t("повні умови купівлі товарів.", "полные условия покупки товаров.")}</li>
                  </ul>
                </div>
              </section>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
