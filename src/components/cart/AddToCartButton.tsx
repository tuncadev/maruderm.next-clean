"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { CartIcon, CheckIcon } from "@/components/icons";
import { useConsent } from "@/components/consent/ConsentProvider";
import { sendAnalyticsEvent } from "@/lib/analytics";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

type Status = "idle" | "pending" | "success";

export default function AddToCartButton({ productId, productName }: { productId: number; productName: string }) {
  const { addItem } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const { choices } = useConsent();
  const { dictionary } = useStorefrontI18n();

  useEffect(() => {
    if (status !== "success") return;

    const timeout = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(timeout);
  }, [status]);

  async function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    setStatus("pending");

    try {
      if (!(await addItem(productId, 1))) {
        setStatus("idle");
        return;
      }
      if (choices.analytics) {
        void sendAnalyticsEvent({
          eventType: "add_to_cart",
          path: location.pathname,
          objectType: "product",
          objectId: productId,
          objectName: productName,
        });
      }
      setStatus("success");
    } catch {
      setStatus("idle");
    }
  }

  return (
    <button
      type="button"
      className={`product-card__cart${status === "pending" ? " is-pending" : ""}`}
      aria-label={`${dictionary.product.addToCart}: ${productName}`}
      disabled={status === "pending"}
      onClick={handleClick}
    >
      {status === "success" ? <CheckIcon /> : <CartIcon />}
      {status === "success" && <span className="product-card__toast">{dictionary.product.added}</span>}
    </button>
  );
}
