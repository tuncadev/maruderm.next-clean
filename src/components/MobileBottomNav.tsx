"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { CartIcon, HomeIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname, stripLocalePrefix } from "@/i18n/pathname";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cart } = useCart();
  const { locale, dictionary } = useStorefrontI18n();
  const routePathname = stripLocalePrefix(pathname);

  return (
    <nav className="mobile-bottom-nav" aria-label={dictionary.navigation.mobileNavigation}>
      <div className="mobile-bottom-nav__list">
        <Link className={routePathname === "/" ? "is-active" : ""} href={localizePathname("/", locale)}>
          <HomeIcon />
          <span>{dictionary.navigation.home}</span>
        </Link>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("maruderm:open-mobile-menu"))}
        >
          <MenuIcon />
          <span>{dictionary.navigation.category}</span>
        </button>
        <Link href={`${localizePathname("/catalog", locale)}?search=`}>
          <SearchIcon />
          <span>{dictionary.common.search}</span>
        </Link>
        <Link className={routePathname === "/cart" ? "is-active" : ""} href={localizePathname("/cart", locale)}>
          <span className="mobile-bottom-nav__cart-icon">
            <CartIcon />
            {cart.itemsCount > 0 && <span className="mobile-bottom-nav__count">{cart.itemsCount}</span>}
          </span>
          <span>{dictionary.common.cart}</span>
        </Link>
      </div>
    </nav>
  );
}
