"use server";

import { getCurrentUser } from "@/lib/auth";
import { getServerWishlistIds, toggleServerWishlist } from "@/lib/wishlist";
import { getProductsByIds } from "@/lib/catalog";
import type { CatalogProduct } from "@/lib/catalog";
import type { Locale } from "@/i18n/config";

export async function isLoggedInAction(): Promise<boolean> {
  const user = await getCurrentUser();
  return !!user;
}

export async function getWishlistIdsAction(): Promise<number[]> {
  return getServerWishlistIds();
}

export async function toggleWishlistAction(productId: number): Promise<number[]> {
  return toggleServerWishlist(productId);
}

export async function getProductsByIdsAction(ids: number[], language: Locale = "uk"): Promise<CatalogProduct[]> {
  return getProductsByIds(ids, language);
}
