"use client";

import { useEffect, useState } from "react";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { HeartIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

export default function WishlistButton({
  productId,
  className = "product-card__heart",
}: {
  productId: number;
  className?: string;
}) {
  const { isSaved, toggle, pending, ready } = useWishlist();
  const saved = isSaved(productId);
  const [toast, setToast] = useState<string | null>(null);
  const { dictionary } = useStorefrontI18n();

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(timeout);
  }, [toast]);

  async function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    const wasSaved = saved;
    await toggle(productId);
    setToast(wasSaved ? dictionary.wishlist.removed : dictionary.wishlist.added);
  }

  return (
    <button
      type="button"
      className={`${className}${saved ? " is-active" : ""}`}
      aria-label={saved ? dictionary.wishlist.remove : dictionary.wishlist.add}
      aria-pressed={saved}
      disabled={pending || !ready}
      onClick={handleClick}
    >
      <HeartIcon />
      {toast && <span className="product-card__toast product-card__toast--below">{toast}</span>}
    </button>
  );
}
