import Link from "next/link";
import { getHeaderData } from "@/lib/header";
import { imageDimensions } from "@/lib/url";
import { getCurrentUser } from "@/lib/auth";
import SearchBar from "@/components/SearchBar";
import MegaMenu from "@/components/MegaMenu";
import CartWidget from "@/components/cart/CartWidget";
import WishlistWidget from "@/components/wishlist/WishlistWidget";
import { UserIcon } from "@/components/icons";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";
import { isMultilingualEnabled } from "@/i18n/config";

export default async function SiteHeader() {
  const locale = await getRequestLocale();
  const [{ chrome, searchCategories, megaMenu }, user] = await Promise.all([
    getHeaderData(locale),
    getCurrentUser(),
  ]);
  const dictionary = await getDictionary(locale);
  const announcementMessages = locale === "ru"
    ? [
        "Maruderm уже в Украине",
        "Все товары по минимальным ценам",
        "Экономия до 80 грн",
        "Скидка применяется автоматически",
      ]
    : [
        "Maruderm уже в Україні",
        "Усі товари за мінімальними цінами",
        "Економія до 80 грн",
        "Знижка застосовується автоматично",
      ];

  return (
    <header className="site-header">
      <Link className="opening-announcement" href={localizePathname("/catalog", locale)}>
        <span className="opening-announcement__viewport">
          <span className="opening-announcement__track">
            {[false, true].map((duplicate) => (
              <span className="opening-announcement__group" aria-hidden={duplicate || undefined} key={String(duplicate)}>
                {announcementMessages.map((message) => (
                  <span className="opening-announcement__message" key={message}>
                    <span aria-hidden="true">✦</span>
                    {message}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>
      </Link>
      <div className="site-header__top">
        <div className="shell site-header__row">
          <Link href={localizePathname("/", locale)} className="brand-logo" aria-label={chrome.siteName}>
            {chrome.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={chrome.logoUrl}
                alt={chrome.siteName}
                {...(imageDimensions(chrome.logoUrl) ?? { width: 236, height: 80 })}
              />
            ) : (
              <span className="brand-logo-text">
                maru<span>derm</span>
              </span>
            )}
          </Link>

          <SearchBar categories={searchCategories} locale={locale} />

          <div className="site-header__actions">
            {isMultilingualEnabled() && (
              <LanguageSwitcher locale={locale} labels={dictionary.language} />
            )}
            <WishlistWidget />
            <CartWidget />
            <Link href={localizePathname(user ? "/account" : "/login", locale)} aria-label={dictionary.account.label}>
              <UserIcon />
              <span>{user ? user.firstName || user.displayName : dictionary.account.signIn}</span>
            </Link>
          </div>
        </div>
      </div>

      <MegaMenu items={megaMenu} />
    </header>
  );
}
