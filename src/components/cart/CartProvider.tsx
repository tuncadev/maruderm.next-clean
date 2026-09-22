"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Address, Cart } from "@/lib/cart";
import {
  addToCartAction,
  getCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "@/app/actions/cart";
import { useLocaleText } from "@/i18n/StorefrontI18nProvider";

interface CartContextValue {
  cart: Cart;
  ready: boolean;
  pending: boolean;
  error: string | null;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  refresh: () => Promise<void>;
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
  totalHtml: "",
  needsShipping: false,
  shippingRates: [],
  billingAddress: EMPTY_ADDRESS,
  shippingAddress: EMPTY_ADDRESS,
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const t = useLocaleText();
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cookies (cart token/nonce) can only be written from a Server Action,
    // not during a Server Component render, so the initial cart is fetched
    // client-side on mount rather than passed down from the layout.
    getCartAction()
      .then(setCart)
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const run = useCallback(async (task: () => Promise<Cart>) => {
    setPending(true);
    setError(null);

    try {
      const next = await task();
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Не вдалося оновити кошик.", "Не удалось обновить корзину."));
    } finally {
      setPending(false);
    }
  }, [t]);

  const addItem = useCallback(
    (productId: number, quantity = 1) => run(() => addToCartAction(productId, quantity)),
    [run],
  );
  const updateItem = useCallback(
    (key: string, quantity: number) => run(() => updateCartItemAction(key, quantity)),
    [run],
  );
  const removeItem = useCallback((key: string) => run(() => removeCartItemAction(key)), [run]);
  const refresh = useCallback(() => run(() => getCartAction()), [run]);

  return (
    <CartContext.Provider value={{ cart, ready, pending, error, addItem, updateItem, removeItem, refresh }}>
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
