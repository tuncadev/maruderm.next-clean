import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileBottomNav from "@/components/MobileBottomNav";
import Snowfall from "@/components/Snowfall";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import MetaPixelTracker from "@/components/MetaPixelTracker";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { LOCALE_DEFINITIONS } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { StorefrontI18nProvider } from "@/i18n/StorefrontI18nProvider";
import "./globals.css";

const rozetkaWeb = localFont({
  variable: "--font-rozetka",
  display: "swap",
  src: [
    { path: "../fonts/RozetkaWeb-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/RozetkaWeb-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/RozetkaWeb-Bold.woff2", weight: "700", style: "normal" },
  ],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: locale === "ru" ? "Maruderm Украина — официальный магазин косметики" : "Maruderm Україна — офіційний магазин косметики",
      template: `%s — ${locale === "ru" ? "Maruderm Украина" : SITE_NAME}`,
    },
    applicationName: locale === "ru" ? "Maruderm Украина" : SITE_NAME,
    description: locale === "ru" ? "Официальный интернет-магазин Maruderm в Украине: действенные формулы для ухода за кожей, волосами и телом." : DEFAULT_DESCRIPTION,
    category: "beauty",
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    referrer: "origin-when-cross-origin",
    formatDetection: { email: false, address: false, telephone: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);

  return (
    <html lang={LOCALE_DEFINITIONS[locale].htmlLang} className={`${rozetkaWeb.variable}`}>
      <body>
        <StorefrontI18nProvider locale={locale} dictionary={dictionary}>
        <ConsentProvider>
          <AnalyticsTracker />
          <MetaPixelTracker />
          <CartProvider>
            <WishlistProvider>
              <SiteHeader />
              {children}
              <SiteFooter />
              <MobileBottomNav />
            </WishlistProvider>
          </CartProvider>
        </ConsentProvider>
        </StorefrontI18nProvider>
        <Snowfall />
      </body>
    </html>
  );
}
