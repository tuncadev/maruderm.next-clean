"use server";

import {
  addToCart,
  changeHolidaySet,
  applyCoupon,
  getCart,
  removeCartItem,
  removeCoupon,
  StoreApiError,
  updateCartItem,
  type Cart,
} from "@/lib/cart";

// Production builds hide thrown Server Action errors from the client, so a
// rejected coupon comes back as a result the form can explain.
export type CouponResult = { ok: true; cart: Cart } | { ok: false; reason: "rejected" | "failed" };

export async function getCartAction(): Promise<Cart> {
  return getCart();
}

export async function addToCartAction(productId: number, quantity = 1): Promise<Cart> {
  return addToCart(productId, quantity);
}

export async function addHolidaySetAction(slug: string): Promise<Cart | null> {
  try {
    return await changeHolidaySet(slug);
  } catch (error) {
    if (isRejection(error)) return null;
    throw error;
  }
}

export async function updateCartItemAction(key: string, quantity: number): Promise<Cart> {
  return updateCartItem(key, quantity);
}

export async function removeCartItemAction(key: string): Promise<Cart> {
  return removeCartItem(key);
}

export async function applyCouponAction(code: string): Promise<CouponResult> {
  const trimmed = code.trim();
  if (!trimmed) return { ok: false, reason: "rejected" };

  try {
    return { ok: true, cart: await applyCoupon(trimmed) };
  } catch (error) {
    if (!isRejection(error)) return { ok: false, reason: "failed" };
  }

  // Codes are one per order, so WooCommerce refuses a second one while
  // another is applied. Swap them, and restore the previous code when the
  // new one is refused on its own.
  try {
    const previous = (await getCart()).coupons.map((coupon) => coupon.code);
    if (previous.length === 0) return { ok: false, reason: "rejected" };

    for (const existing of previous) await removeCoupon(existing);

    try {
      return { ok: true, cart: await applyCoupon(trimmed) };
    } catch (error) {
      for (const existing of previous) await applyCoupon(existing).catch(() => null);
      return { ok: false, reason: isRejection(error) ? "rejected" : "failed" };
    }
  } catch {
    return { ok: false, reason: "failed" };
  }
}

function isRejection(error: unknown): boolean {
  return error instanceof StoreApiError && error.status >= 400 && error.status < 500;
}

export async function removeCouponAction(code: string): Promise<Cart> {
  return removeCoupon(code);
}
