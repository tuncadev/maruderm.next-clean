"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccountTab } from "@/components/account/AccountTabContext";
import { getProductsByIdsAction } from "@/app/actions/wishlist";
import { readRecentlyViewed } from "@/lib/recentlyViewed";
import type { CatalogProduct } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { ClockIcon } from "@/components/account/icons";
import { useLocaleText, useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function RecentPanel() {
  const { active } = useAccountTab();
  const t = useLocaleText();
  const { locale } = useStorefrontI18n();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const isActive = active === "recent";

  useEffect(() => {
    const ids = readRecentlyViewed();

    if (ids.length === 0) return;

    getProductsByIdsAction(ids, locale).then((fetched) => {
      const byId = new Map(fetched.map((product) => [product.databaseId, product]));
      setProducts(ids.map((id) => byId.get(id)).filter((product) => product !== undefined));
    });
  }, [locale]);

  return (
    <section
      className={`account-panel${isActive ? " is-active" : ""}`}
      role="tabpanel"
      data-account-panel="recent"
      hidden={!isActive}
    >
      <header className="account-panel__heading">
        <div>
          <span className="kicker">{t("Твоя історія", "Ваша история")}</span>
          <h2>{t("Нещодавно переглянуті", "Недавно просмотренные")}</h2>
          <p>{t("Продовжуй вибір із того місця, де зупинилася.", "Продолжайте выбор с того места, где остановились.")}</p>
        </div>
      </header>
      <div className="product-grid account-product-grid">
        {products.map((product) => (
          <ProductCard key={product.databaseId} product={product} />
        ))}
      </div>
      <div className="account-empty" hidden={products.length > 0}>
        <span>
          <ClockIcon />
        </span>
        <h3>{t("Історія переглядів порожня", "История просмотров пуста")}</h3>
        <p>{t("Товари, які ти відкриватимеш, з’являться тут.", "Товары, которые вы будете открывать, появятся здесь.")}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {t("Відкрити каталог", "Открыть каталог")}
        </Link>
      </div>
    </section>
  );
}
