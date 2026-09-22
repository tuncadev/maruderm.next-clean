"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { getProductsByIdsAction } from "@/app/actions/wishlist";
import { toggleNotificationAction } from "@/app/actions/dashboard";
import type { CatalogProduct } from "@/lib/catalog";
import { imageDimensions } from "@/lib/url";
import { BellIcon, CloseIcon } from "@/components/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

function NotificationRow({ product, onRemoved }: { product: CatalogProduct; onRemoved: (id: number) => void }) {
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const [pending, setPending] = useState(false);

  async function handleUnsubscribe() {
    setPending(true);
    await toggleNotificationAction(product.databaseId, locale);
    onRemoved(product.databaseId);
  }

  return (
    <article className="account-notification">
      <div className="account-notification__image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.name} {...imageDimensions(product.imageUrl)} />
      </div>
      <div className="account-notification__copy">
        <span>{product.categoryLabel}</span>
        <h3>{product.name}</h3>
        <p>
          <i />
          {t("Очікуємо повернення", "Ожидаем возвращения")}
        </p>
      </div>
      <div className="account-notification__delivery">
        <span>
          <BellIcon />
        </span>
        <div>
          <small>{t("Спосіб сповіщення", "Способ уведомления")}</small>
          <strong>Email · {product.categoryLabel}</strong>
        </div>
      </div>
      <button type="button" disabled={pending} onClick={handleUnsubscribe}>
        <CloseIcon />
        <span>{t("Вимкнути", "Отключить")}</span>
      </button>
    </article>
  );
}

export default function NotificationsPanel({ productIds }: { productIds: number[] }) {
  const { active } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const isActive = active === "notifications";

  useEffect(() => {
    if (productIds.length === 0) return;

    getProductsByIdsAction(productIds, locale).then(setProducts);
  }, [productIds, locale]);

  const visibleProducts = productIds.length === 0 ? [] : products;

  function handleRemoved(id: number) {
    setProducts((current) => current.filter((product) => product.databaseId !== id));
  }

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="notifications"
      hidden={!isActive}
    >
      <header className="account-panel__heading">
        <div>
          <span className="kicker">{t("Стежимо за товарами", "Следим за товарами")}</span>
          <h2>{t("Сповіщення про наявність", "Уведомления о наличии")}</h2>
          <p>{t("Ми повідомимо на email, щойно обраний товар знову буде доступний.", "Мы сообщим по email, как только выбранный товар снова будет доступен.")}</p>
        </div>
        <span className="account-panel__count">
          <b>{visibleProducts.length}</b> {t("активні", "активных")}
        </span>
      </header>
      <div className="account-notifications">
        {visibleProducts.map((product) => (
          <NotificationRow key={product.databaseId} product={product} onRemoved={handleRemoved} />
        ))}
      </div>
      <div className="account-empty" hidden={visibleProducts.length > 0}>
        <span>
          <BellIcon />
        </span>
        <h3>{t("Активних сповіщень немає", "Активных уведомлений нет")}</h3>
        <p>{t("Натисни дзвіночок біля відсутнього товару — і ми додамо його сюди.", "Нажмите колокольчик у отсутствующего товара — и мы добавим его сюда.")}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {t("Перейти до каталогу", "Перейти в каталог")}
        </Link>
      </div>
    </section>
  );
}
