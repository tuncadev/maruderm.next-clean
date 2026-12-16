"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Address, Cart } from "@/lib/cart";
import { groupHolidaySets, type DisplayCart } from "@/lib/holidayCart";
import {
  addHolidaySetAction,
  addToCartAction,
  applyCouponAction,
  getCartAction,
  removeCartItemAction,
  removeCouponAction,
  updateCartItemAction,
} from "@/app/actions/cart";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { storefrontErrorCopy } from "@/lib/storefrontError";
import { trackMetaAddToCart } from "@/lib/metaPixel";

interface CartContextValue {
  cart: DisplayCart;
  ready: boolean;
  pending: boolean;
  error: string | null;
  // Each action resolves true only when the Store API confirmed it.
  addItem: (productId: number, quantity?: number) => Promise<boolean>;
  addHolidaySet: (slug: string) => Promise<"added" | "unavailable" | "failed">;
  updateItem: (key: string, quantity: number) => Promise<boolean>;
  removeItem: (key: string) => Promise<boolean>;
  // Resolves "rejected" when WooCommerce refused the code itself.
  applyCoupon: (code: string) => Promise<"applied" | "rejected" | "failed">;
  removeCoupon: (code: string) => Promise<boolean>;
  refresh: () => Promise<boolean>;
}

const EMPTY_ADDRESS: Address = {
  firstName: "",
  lastName: "",
  company: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postcode: "",
  country: "UA",
  email: "",
  phone: "",
};

const EMPTY_CART: Cart = {
  paymentMethods: [],
  items: [],
  itemsCount: 0,
  subtotalHtml: "",
  coupons: [],
  totalHtml: "",
  totalAmount: "",
  needsShipping: false,
  shippingRates: [],
  billingAddress: EMPTY_ADDRESS,
  shippingAddress: EMPTY_ADDRESS,
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { locale } = useStorefrontI18n();
  const failureMessage = storefrontErrorCopy[locale].message;
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const displayCart = useMemo(() => groupHolidaySets(cart, locale), [cart, locale]);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cookies (cart token/nonce) can only be written from a Server Action,
    // not during a Server Component render, so the initial cart is fetched
    // client-side on mount rather than passed down from the layout.
    getCartAction()
      .then(setCart)
      .catch(() => setError(failureMessage))
      .finally(() => setReady(true));
  }, [failureMessage]);

  const run = useCallback(async (task: () => Promise<Cart>): Promise<Cart | null> => {
    setPending(true);
    setError(null);

    try {
      const next = await task();
      setCart(next);
      return next;
    } catch {
      setError(failureMessage);
      return null;
    } finally {
      setPending(false);
    }
  }, [failureMessage]);

  const addItem = useCallback(
    async (productId: number, quantity = 1) => {
      const next = await run(() => addToCartAction(productId, quantity));
      const item = next?.items.find((entry) => entry.productId === productId && !entry.holidaySet);
      if (item) trackMetaAddToCart({ productId, quantity, unitPrice: item.unitPrice, currency: item.currency });
      return next !== null;
    },
    [run],
  );
  const addHolidaySet = useCallback(async (slug: string) => {
    setPending(true);
    setError(null);
    try {
      const next = await addHolidaySetAction(slug);
      if (!next) return "unavailable" as const;
      setCart(next);
      for (const item of next.items.filter((line) => line.holidaySet === slug)) {
        trackMetaAddToCart({ productId: item.productId, quantity: 1, unitPrice: item.unitPrice, currency: item.currency });
      }
      return "added" as const;
    } catch {
      // A lost response may still have committed. Read back instead of retrying the mutation.
      await getCartAction().then(setCart).catch(() => setError(failureMessage));
      return "failed" as const;
    } finally {
      setPending(false);
    }
  }, [failureMessage]);

  const updateItem = useCallback(
    (key: string, quantity: number) => run(() => updateCartItemAction(key, quantity)).then(Boolean),
    [run],
  );
  const removeItem = useCallback((key: string) => run(() => removeCartItemAction(key)).then(Boolean), [run]);
  const applyCoupon = useCallback(async (code: string) => {
    setPending(true);
    setError(null);

    try {
      const result = await applyCouponAction(code);
      // A refused swap may have changed the applied codes; show the real cart.
      setCart(result.ok ? result.cart : await getCartAction());
      return result.ok ? "applied" : result.reason;
    } catch {
      return "failed";
    } finally {
      setPending(false);
    }
  }, []);
  const removeCoupon = useCallback((code: string) => run(() => removeCouponAction(code)).then(Boolean), [run]);
  const refresh = useCallback(() => run(() => getCartAction()).then(Boolean), [run]);

  return (
    <CartContext.Provider value={{ cart: displayCart, ready, pending, error, addItem, addHolidaySet, updateItem, removeItem, applyCoupon, removeCoupon, refresh }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
