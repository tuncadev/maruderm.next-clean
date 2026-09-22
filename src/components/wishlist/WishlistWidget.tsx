"use client";

import Link from "next/link";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { HeartIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function WishlistWidget() {
  const { ids, loggedIn } = useWishlist();
  const { locale, dictionary } = useStorefrontI18n();

  return (
    <Link
      href={localizePathname(loggedIn ? "/account#wishlist" : "/wishlist", locale)}
      aria-label={dictionary.wishlist.label}
      className="wishlist-widget"
    >
      <HeartIcon />
      {ids.length > 0 && <span className="action-count">{ids.length}</span>}
    </Link>
  );
}
