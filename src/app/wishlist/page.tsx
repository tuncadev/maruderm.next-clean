import "./wishlist.css";
import type { Metadata } from "next";
import WishlistPageView from "@/components/wishlist/WishlistPageView";
import { createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  return createMetadata({
    title: dictionary.wishlist.metaTitle,
    description: dictionary.wishlist.metaDescription,
    path: localizePathname("/wishlist", locale),
    index: false,
  });
}

export default async function WishlistPage() {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  return (
    <main className="wishlist-page">
      <div className="shell">
        <header className="wishlist-page__heading">
          <span className="kicker">{dictionary.wishlist.kicker}</span>
          <h1>{dictionary.wishlist.title}</h1>
        </header>
        <WishlistPageView />
      </div>
    </main>
  );
}
