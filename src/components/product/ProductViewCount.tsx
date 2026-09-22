"use client";

import { useEffect, useState } from "react";
import { useConsent } from "@/components/consent/ConsentProvider";
import { sendAnalyticsEvent } from "@/lib/analytics";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

function viewerLabel(count: number, labels: StorefrontDictionary["product"]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return labels.viewerOne;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return labels.viewerFew;
  return labels.viewerMany;
}

export default function ProductViewCount({
  productId,
  productName,
  categoryName,
}: {
  productId: number;
  productName: string;
  categoryName: string;
}) {
  const { choices } = useConsent();
  const [count, setCount] = useState<number | null>(null);
  const { locale, dictionary } = useStorefrontI18n();

  useEffect(() => {
    let active = true;
    fetch(`/api/analytics?productId=${productId}`)
      .then((response) => response.json())
      .then((data) => active && setCount(Number(data.viewCount) || 0))
      .catch(() => undefined);
    return () => { active = false; };
  }, [productId]);

  useEffect(() => {
    if (!choices.analytics) return;
    void sendAnalyticsEvent({
      eventType: "product_view",
      path: location.pathname,
      objectType: "product",
      objectId: productId,
      objectName: productName,
      categoryName,
    }).then((result) => {
      if (typeof result?.viewCount === "number") setCount(result.viewCount);
    });
  }, [categoryName, choices.analytics, productId, productName]);

  if (count === null) return null;

  return <p className="product-summary__views">{dictionary.product.viewed} {count.toLocaleString(locale === "ru" ? "ru-UA" : "uk-UA")} {viewerLabel(count, dictionary.product)}</p>;
}
