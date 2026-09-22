import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

export default function OpeningSaleSection({ locale }: { locale: Locale }) {
  const copy = locale === "ru"
    ? {
        eyebrow: "ОФИЦИАЛЬНОЕ ОТКРЫТИЕ MARUDERM",
        heading: "Стартовые цены уже в каталоге.",
        description: "В честь открытия каждый доступный продукт можно заказать по его минимальной цене. Скидка применяется автоматически — без промокода.",
        label: "Выбрать свой уход",
        maximumLabel: "максимальная экономия",
        averageLabel: "средняя экономия",
      }
    : {
        eyebrow: "ОФІЦІЙНЕ ВІДКРИТТЯ MARUDERM",
        heading: "Стартові ціни вже в каталозі.",
        description: "На честь відкриття кожен доступний продукт можна замовити за його мінімальною ціною. Знижка застосовується автоматично — без промокоду.",
        label: "Обрати свій догляд",
        maximumLabel: "максимальна економія",
        averageLabel: "середня економія",
      };

  return (
    <section className="opening-sale" aria-labelledby="opening-sale-title">
      <div className="shell opening-sale__inner">
        <div className="opening-sale__copy">
          <span className="kicker">{copy.eyebrow}</span>
          <h2 id="opening-sale-title">{copy.heading}</h2>
          <p>{copy.description}</p>
          <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
            {copy.label} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="opening-sale__offer">
          <span>{locale === "ru" ? "СКИДКИ" : "ЗНИЖКИ"}</span>
          <div className="opening-sale__maximum">
            <strong>до 80 грн</strong>
            <small>{copy.maximumLabel}</small>
          </div>
          <div className="opening-sale__average">
            <strong>55 грн</strong>
            <small>{copy.averageLabel}</small>
          </div>
        </div>
      </div>
    </section>
  );
}
