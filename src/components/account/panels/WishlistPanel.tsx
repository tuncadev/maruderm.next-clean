"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getProductsByIdsAction } from "@/app/actions/wishlist";
import type { CatalogProduct } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { AccountHeartIcon } from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function WishlistPanel() {
  const { active } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const { ids, ready } = useWishlist();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const isActive = active === "wishlist";

  useEffect(() => {
    if (!ready || ids.length === 0) return;

    getProductsByIdsAction(ids, locale).then(setProducts);
  }, [ready, ids, locale]);

  const visibleProducts = ids.length === 0 ? [] : products;

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="wishlist"
      hidden={!isActive}
    >
      <header className="account-panel__heading">
        <div>
          <span className="kicker">{t("Збережене", "Сохраненное")}</span>
          <h2>{t("Обрані товари", "Избранные товары")}</h2>
          <p>{t("Твоя персональна полиця засобів, до яких хочеться повернутися.", "Ваша персональная полка средств, к которым хочется вернуться.")}</p>
        </div>
        <span className="account-panel__count">
          <b>{ids.length}</b> {t("товарів", "товаров")}
        </span>
      </header>
      <div className="product-grid account-product-grid">
        {visibleProducts.map((product) => (
          <ProductCard key={product.databaseId} product={product} />
        ))}
      </div>
      <div className="account-empty" hidden={ids.length > 0}>
        <span>
          <AccountHeartIcon />
        </span>
        <h3>{t("Список обраного порожній", "Список избранного пуст")}</h3>
        <p>{t("Зберігай товари серцем, щоб легко знайти їх пізніше.", "Сохраняйте товары сердцем, чтобы легко найти их позже.")}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {t("Перейти до каталогу", "Перейти в каталог")}
        </Link>
      </div>
    </section>
  );
}
