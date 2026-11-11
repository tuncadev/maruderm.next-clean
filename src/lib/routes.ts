export const TERMS_AND_PRIVACY_SLUG = "umovy-ta-konfidentsiinist";
export const TERMS_AND_PRIVACY_PATH = `/${TERMS_AND_PRIVACY_SLUG}`;
export const BANK_DETAILS_SLUG = "rekvizyty";
export const BANK_DETAILS_PATH = `/${BANK_DETAILS_SLUG}`;

// Shared by the content repository, static params and pre-render 404 handling.
export const CONTENT_PAGE_SLUGS = [
  "dostavka-i-oplata",
  "povernennya",
  "kontakty",
  "faq",
  TERMS_AND_PRIVACY_SLUG,
  "public-offer",
] as const;

// Dedicated single-segment app routes take precedence over app/[slug]. Keep
// this list aligned when adding a top-level page, route handler or public file.
// Nested paths are outside the general-content slug check.
export const NON_CONTENT_SLUGS = new Set([
  "account", "cart", "catalog", "checkout", "hair-analysis", "login",
  "polityka-cookie", "pro-prodavtsia", "register", BANK_DETAILS_SLUG,
  "shop-checkout", "wishlist",
  "site.webmanifest", "android-chrome-192x192.png", "android-chrome-512x512.png",
  "favicon-32x32.png", "favicon-16x16.png", "apple-touch-icon.png",
]);

/** /rekvizyty link that pre-fills the payment QR with an order's number and amount. */
export function bankDetailsQuery({ orderNumber, amount }: { orderNumber: string; amount: string }): string {
  return `?${new URLSearchParams({ order: orderNumber, amount }).toString()}`;
}
