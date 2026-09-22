import "@/app/tovar/product.css";
import "./cart.css";
import type { Metadata } from "next";
import CartPageView from "@/components/cart/CartPageView";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  return createMetadata({ title: dictionary.ui.cartMetaTitle, description: dictionary.ui.cartMetaDescription, path: localizePathname("/cart", locale), index: false });
}

export default async function CartPage() {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  return (
    <main className="cart-page">
      <div className="shell">
        <header className="cart-page__heading">
          <span className="kicker">{dictionary.ui.yourSelection}</span>
          <h1>{dictionary.common.cart}</h1>
        </header>
        <CartPageView />
      </div>
    </main>
  );
}
