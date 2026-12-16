import type { Locale } from "@/i18n/config";
import type { Cart, CartItem } from "@/lib/cart";
import { productNames, sets } from "@/lib/holidaySets";

export type CartSet = Pick<CartItem, "key" | "name" | "quantity" | "minQuantity" | "maxQuantity"> & {
  members: CartItem[];
};

export type DisplayCart = Omit<Cart, "items"> & { items: (CartItem | CartSet)[] };

// Only group the presentation. Stock, order lines and analytics use the
// individual WooCommerce products, including any separately purchased copies.
export function groupHolidaySets(cart: Cart, locale: Locale): DisplayCart {
  if (!cart.items.some((line) => line.holidaySet)) return cart;

  const items: DisplayCart["items"] = [];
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
    if (!complete || minor !== offer.price * 100) {
      // A stale external cart can lose an item. Keep it removable and never
      // represent the remaining lines as a complete discounted set.
      items.push(...members);
      continue;
    }
    const label = locale === "ru" ? "Набор" : "Набір";
    items.push({
      key: "holiday:" + offer.slug,
      name: label + " «" + offer.title[locale].replace("|", " ") + "»",
      quantity: line.quantity,
      members: offer.items.map(([id]) => ({
        ...members.find((member) => member.productId === id)!,
        name: productNames[id][locale],
      })),
      minQuantity: 1,
      maxQuantity: Math.min(...members.map((item) => item.maxQuantity)),
    });
  }
  return { ...cart, items };
}
