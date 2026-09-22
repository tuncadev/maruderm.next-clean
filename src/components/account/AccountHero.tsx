import Link from "next/link";
import type { LoyaltySummary } from "@/lib/dashboard";
import { SparklesIcon } from "@/components/account/icons";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

function formatPoints(points: number, locale: Locale): string {
  return Math.max(0, points).toLocaleString(locale === "ru" ? "ru-UA" : "uk-UA");
}

export default function AccountHero({
  name,
  initials,
  avatarUrl,
  loyalty,
  locale,
}: {
  name: string;
  initials: string;
  avatarUrl: string;
  loyalty: LoyaltySummary;
  locale: Locale;
}) {
  const t = (ukrainian: string, russian: string) => locale === "ru" ? russian : ukrainian;
  return (
    <section className="account-hero">
      <div className="shell">
        <nav className="breadcrumbs" aria-label={t("Навігаційний ланцюжок", "Навигационная цепочка")}>
          <Link href={localizePathname("/", locale)}>{t("Головна", "Главная")}</Link>
          <span>/</span>
          <span>{t("Особистий кабінет", "Личный кабинет")}</span>
        </nav>
        <div className="account-hero__content">
          <div className="account-hero__person">
            <span className={`account-avatar${avatarUrl ? " has-image" : ""}`}>
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" />
              ) : (
                <span>{initials}</span>
              )}
              <i aria-hidden="true" />
            </span>
            <div>
              <span className="kicker">{t("Твій простір Maruderm", "Ваше пространство Maruderm")}</span>
              <h1>{t("Привіт", "Здравствуйте")}, {name}!</h1>
              <p>{t("Усе про твої замовлення та б’юті-ритуали — в одному місці.", "Все о ваших заказах и бьюти-ритуалах — в одном месте.")}</p>
            </div>
          </div>
          <div className="account-hero__club">
            <span className="account-hero__club-icon">
              <SparklesIcon />
            </span>
            <div>
              <small>Maruderm Club · {loyalty.tier}</small>
              <strong>{formatPoints(loyalty.points, locale)} {t("бонусів", "бонусов")}</strong>
              <span>
                <i style={{ width: `${loyalty.progress.toFixed(2)}%` }} />
              </span>
              <p>
                {loyalty.next_tier
                  ? `${t("Ще", "Еще")} ${formatPoints(loyalty.remaining, locale)} ${t("бонусів до рівня", "бонусов до уровня")} ${loyalty.next_tier}`
                  : t("Найвищий рівень Maruderm Club", "Высший уровень Maruderm Club")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
