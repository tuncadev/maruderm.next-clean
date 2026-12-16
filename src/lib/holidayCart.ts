import type { Locale } from "@/i18n/config";
import type { Cart, CartItem } from "@/lib/cart";
import { productNames, sets } from "@/lib/holidaySets";

// Only group the presentation. Stock, order lines and analytics use the
// individual WooCommerce products, including any separately purchased copies.
export function groupHolidaySets(cart: Cart, locale: Locale): Cart {
  if (!cart.items.some((line) => line.holidaySet)) return cart;

  const items: CartItem[] = [];
  const seen = new Set<string>();
  for (const line of cart.items) {
    const offer = line.holidaySet && sets.find((set) => set.slug === line.holidaySet);
    if (!offer) {
      items.push(line);
      continue;
    }
    if (seen.has(offer.slug)) continue;
    seen.add(offer.slug);

    const members = cart.items.filter((item) => item.holidaySet === offer.slug);
    const complete =
      members.length === offer.items.length &&
      offer.items.every(([id]) =>
        members.some((item) => item.productId === id && item.quantity === line.quantity),
      );
    const minor = members.reduce((sum, item) => sum + Math.round(item.unitPrice * 100), 0);
    const money = (amount: number) => (amount / 100).toFixed(2).replace(".", ",") + " ₴";
    if (!complete || minor !== offer.price * 100) {
      // A stale external cart can lose an item. Keep it removable and never
      // represent the remaining lines as a complete discounted set.
      items.push(...members);
      continue;
    }
    const label = locale === "ru" ? "Набор" : "Набір";
    items.push({
      ...line,
      key: "holiday:" + offer.slug,
      name: label + " «" + offer.title[locale].replace("|", " ") + "»",
      permalink: "/#" + offer.slug,
      setContents: offer.items.map(([id]) => productNames[id][locale]),
      minQuantity: 1,
      maxQuantity: Math.min(...members.map((item) => item.maxQuantity)),
      unitPrice: minor / 100,
      priceHtml: money(minor),
      lineTotalHtml: money(minor * line.quantity),
    });
  }
  return { ...cart, items };
}
