"use client";

import Link from "next/link";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { orderStatusLabel, type OrderSummary } from "@/lib/order";
import type { LoyaltySummary } from "@/lib/dashboard";
import type { CatalogProduct } from "@/lib/catalog";
import { imageDimensions } from "@/lib/url";
import {
  PackageIcon,
  AccountHeartIcon,
  SparklesIcon,
  AccountUserIcon,
  AccountArrowIcon,
} from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

function formatPoints(points: number, locale: "uk" | "ru"): string {
  return Math.max(0, points).toLocaleString(locale === "ru" ? "ru-UA" : "uk-UA");
}

export default function OverviewPanel({
  orders,
  loyalty,
  productsById,
}: {
  orders: OrderSummary[];
  loyalty: LoyaltySummary;
  productsById: Record<number, CatalogProduct>;
}) {
  const { active, setActive } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const { ids: wishlistIds } = useWishlist();
  const isActive = active === "overview";
  const lastOrder = orders[0];

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="overview"
      hidden={!isActive}
    >
      <header className="account-panel__heading">
        <div>
          <span className="kicker">{t("Огляд акаунта", "Обзор аккаунта")}</span>
          <h2>{t("Твій beauty-простір", "Ваш beauty-пространство")}</h2>
        </div>
        <span className="account-panel__date">{t("Оновлено сьогодні", "Обновлено сегодня")}</span>
      </header>

      <div className="account-stats">
        <article>
          <span className="account-stat__icon account-stat__icon--purple">
            <PackageIcon />
          </span>
          <div>
            <small>{t("Замовлення", "Заказы")}</small>
            <strong>{orders.length}</strong>
            <p>{t("Уся історія покупок", "Вся история покупок")}</p>
          </div>
          <button type="button" onClick={() => setActive("orders")}>
            →
          </button>
        </article>
        <article>
          <span className="account-stat__icon account-stat__icon--pink">
            <AccountHeartIcon />
          </span>
          <div>
            <small>{t("В обраному", "В избранном")}</small>
            <strong>{wishlistIds.length}</strong>
            <p>{t("Збережені для тебе", "Сохранены для вас")}</p>
          </div>
          <button type="button" onClick={() => setActive("wishlist")}>
            →
          </button>
        </article>
        <article>
          <span className="account-stat__icon account-stat__icon--mint">
            <SparklesIcon />
          </span>
          <div>
            <small>{t("Твій статус", "Ваш статус")}</small>
            <strong>{loyalty.tier}</strong>
            <p>{formatPoints(loyalty.points, locale)} {t("активних бонусів", "активных бонусов")}</p>
          </div>
          <a href="#" aria-label={t("Дізнатися про Maruderm Club", "Узнать о Maruderm Club")}>
            →
          </a>
        </article>
      </div>

      {lastOrder && (
        <article className="account-order-highlight">
          <div className="account-order-highlight__top">
            <div>
              <span className="account-live-dot" />
              <small>{t("Останнє замовлення", "Последний заказ")}</small>
              <h3>№ {lastOrder.orderNumber}</h3>
            </div>
            <div>
              <small>{t("Статус", "Статус")}</small>
              <strong>{orderStatusLabel(lastOrder.status, locale)}</strong>
            </div>
          </div>
          <div className="account-order-highlight__bottom">
            <div className="account-order-thumbs">
              {lastOrder.lineItems.slice(0, 3).map((item) => {
                const product = productsById[item.productId];

                if (!product) return null;

                return (
                  <a key={item.productId} href={localizePathname(product.url, locale)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.imageUrl} alt={product.name} {...imageDimensions(product.imageUrl)} />
                  </a>
                );
              })}
            </div>
            <div>
              <span>{lastOrder.itemCount} {t("товари", "товаров")}</span>
              <strong dangerouslySetInnerHTML={{ __html: lastOrder.totalHtml }} />
            </div>
            <button className="button button--dark" type="button" onClick={() => setActive("orders")}>
              {t("Деталі замовлення", "Детали заказа")}
              <AccountArrowIcon />
            </button>
          </div>
        </article>
      )}

      <div className="account-overview-grid">
        <article className="account-routine-card">
          <span className="account-routine-card__art" />
          <div>
            <span className="kicker">{t("Персональний догляд", "Персональный уход")}</span>
            <h3>{t("Твоя рутина чекає", "Ваша рутина ждет")}</h3>
            <p>{t("Пройди коротку діагностику та отримай добірку засобів під потреби волосся.", "Пройдите короткую диагностику и получите подборку средств под потребности волос.")}</p>
            <Link href={localizePathname("/hair-analysis/", locale)}>
              {t("Пройти діагностику", "Пройти диагностику")}
              <AccountArrowIcon />
            </Link>
          </div>
        </article>
        <article className="account-profile-note">
          <span>
            <AccountUserIcon />
          </span>
          <div>
            <small>{t("Особистий профіль", "Личный профиль")}</small>
            <strong>{t("Перевір контактні дані", "Проверьте контактные данные")}</strong>
            <p>{t("Актуальні дані допомагають швидше оформлювати замовлення.", "Актуальные данные помогают быстрее оформлять заказы.")}</p>
            <button type="button" onClick={() => setActive("profile")}>
              {t("Доповнити профіль →", "Дополнить профиль →")}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
