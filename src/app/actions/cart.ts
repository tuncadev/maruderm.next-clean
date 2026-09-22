"use server";

import { addToCart, getCart, removeCartItem, updateCartItem, type Cart } from "@/lib/cart";

export async function getCartAction(): Promise<Cart> {
  return getCart();
}

export async function addToCartAction(productId: number, quantity = 1): Promise<Cart> {
  return addToCart(productId, quantity);
}

export async function updateCartItemAction(key: string, quantity: number): Promise<Cart> {
  return updateCartItem(key, quantity);
}

export async function removeCartItemAction(key: string): Promise<Cart> {
  return removeCartItem(key);
}
