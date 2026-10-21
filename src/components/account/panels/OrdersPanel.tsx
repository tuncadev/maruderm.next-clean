"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { orderStatusLabel, orderDisplayStatus, type OrderSummary } from "@/lib/order";
import { orderAgainAction } from "@/app/actions/dashboard";
import type { CatalogProduct } from "@/lib/catalog";
import { imageDimensions } from "@/lib/url";
import { PackageIcon, AccountChevronIcon } from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import { BANK_DETAILS_PATH, bankDetailsQuery } from "@/lib/routes";

type Filter = "all" | "active" | "completed";

function OrderRow({
  order,
  productsById,
}: {
  order: OrderSummary;
  productsById: Record<number, CatalogProduct>;
}) {
  const [open, setOpen] = useState(false);
  const [reordering, setReordering] = useState(false);
  const displayStatus = orderDisplayStatus(order.status);
  const router = useRouter();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();

  async function handleOrderAgain() {
    setReordering(true);

    try {
      await orderAgainAction(order.lineItems);
      router.push(localizePathname("/cart", locale));
    } finally {
      setReordering(false);
    }
  }

  return (
    <article className={`account-order${open ? " is-open" : ""}`} data-order-status={displayStatus}>
      <div className="account-order__summary">
        <div className="account-order__number">
          <small>{t("Замовлення", "Заказ")}</small>
          <strong>№ {order.orderNumber}</strong>
          <span>{new Date(order.date).toLocaleDateString(locale === "ru" ? "ru-UA" : "uk-UA", { day: "numeric", month: "long", year: "numeric" })}</span>
        </div>
        <span className={`account-order__status account-order__status--${displayStatus}`}>
          <i />
          {orderStatusLabel(order.status, locale)}
        </span>
        <div className="account-order__products">
          {order.lineItems.slice(0, 3).map((item) => {
            const product = productsById[item.productId];

            return (
              <span key={item.productId}>
                {product && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.imageUrl} alt={product.name} {...imageDimensions(product.imageUrl)} />
                )}
              </span>
            );
          })}
        </div>
        <div className="account-order__total">
          <small>{order.itemCount} {t("товари", "товаров")}</small>
          <strong dangerouslySetInnerHTML={{ __html: order.totalHtml }} />
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${t("Показати деталі замовлення", "Показать детали заказа")} ${order.orderNumber}`}
          onClick={() => setOpen((value) => !value)}
        >
          <AccountChevronIcon />
        </button>
      </div>
      <div className="account-order__details" hidden={!open}>
        <div>
          <small>{t("Доставка", "Доставка")}</small>
          <strong>{order.deliveryAddress}</strong>
          <span>{order.shippingMethod}</span>
        </div>
        <div>
          <small>{t("Оплата", "Оплата")}</small>
          <strong>{order.paymentMethod}</strong>
          <span>{order.isPaid ? t("Сплачено", "Оплачено") : t("Очікує оплати", "Ожидает оплаты")}</span>
          {order.isBankTransfer && !order.isPaid && (
            <Link className="account-order__bank-details" href={`${localizePathname(BANK_DETAILS_PATH, locale)}${bankDetailsQuery({ orderNumber: order.orderNumber, amount: order.totalAmount })}`}>
              {t("Реквізити та QR-код для оплати", "Реквизиты и QR-код для оплаты")}
            </Link>
          )}
        </div>
        <div className="account-order__detail-actions">
          {order.orderAgainEligible && (
            <button type="button" disabled={reordering} onClick={handleOrderAgain}>
              {reordering ? t("Додаємо...", "Добавляем...") : t("Повторити замовлення", "Повторить заказ")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function OrdersPanel({
  orders,
  productsById,
}: {
  orders: OrderSummary[];
  productsById: Record<number, CatalogProduct>;
}) {
  const { active } = useAccountTab();
  const t = useLocaleText();
  const [filter, setFilter] = useState<Filter>("all");
  const isActive = active === "orders";

  const activeCount = orders.filter((order) => orderDisplayStatus(order.status) === "active").length;
  const completedCount = orders.filter((order) => orderDisplayStatus(order.status) === "completed").length;
  const filtered = filter === "all" ? orders : orders.filter((order) => orderDisplayStatus(order.status) === filter);

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="orders"
      hidden={!isActive}
    >
      <header className="account-panel__heading">
        <div>
          <span className="kicker">{t("Історія покупок", "История покупок")}</span>
          <h2>{t("Мої замовлення", "Мои заказы")}</h2>
          <p>{t("Стеж за доставкою, переглядай деталі та повторюй улюблені покупки.", "Следите за доставкой, просматривайте детали и повторяйте любимые покупки.")}</p>
        </div>
      </header>
      <div className="account-order-filters" role="group" aria-label={t("Фільтр замовлень", "Фильтр заказов")}>
        <button className={filter === "all" ? "is-active" : ""} type="button" onClick={() => setFilter("all")}>
          {t("Усі", "Все")} <span>{orders.length}</span>
        </button>
        <button className={filter === "active" ? "is-active" : ""} type="button" onClick={() => setFilter("active")}>
          {t("Активні", "Активные")} <span>{activeCount}</span>
        </button>
        <button
          className={filter === "completed" ? "is-active" : ""}
          type="button"
          onClick={() => setFilter("completed")}
        >
          {t("Завершені", "Завершенные")} <span>{completedCount}</span>
        </button>
      </div>
      <div className="account-orders">
        {filtered.map((order) => (
          <OrderRow key={order.databaseId} order={order} productsById={productsById} />
        ))}
      </div>
      <div className="account-empty" hidden={filtered.length > 0}>
        <span>
          <PackageIcon />
        </span>
        <h3>{t("Тут поки порожньо", "Здесь пока пусто")}</h3>
        <p>{t("Замовлень із таким статусом немає.", "Заказов с таким статусом нет.")}</p>
      </div>
    </section>
  );
}
