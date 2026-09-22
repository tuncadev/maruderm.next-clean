import { getSession, basicAuthHeader, clearSession } from "@/lib/session";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

/** Server-persisted wishlist for logged-in users only; guests use localStorage client-side. */
export async function getServerWishlistIds(): Promise<number[]> {
  const session = await getSession();

  if (!session) return [];

  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/wishlist`, {
    headers: { Authorization: basicAuthHeader(session) },
    cache: "no-store",
  });

  if (res.status === 401) {
    // The stored Application Password no longer works (revoked, account
    // deleted). Clear the zombie session so the UI falls back to logged-out
    // state instead of silently showing empty data forever.
    await clearSession();
    return [];
  }

  if (!res.ok) return [];

  const data = (await res.json()) as { items: number[] };

  return data.items;
}

export async function toggleServerWishlist(productId: number): Promise<number[]> {
  const session = await getSession();

  if (!session) {
    throw new Error("not-authenticated");
  }

  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/wishlist/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: basicAuthHeader(session),
    },
    body: JSON.stringify({ productId }),
    cache: "no-store",
  });

  if (res.status === 401) {
    await clearSession();
    throw new Error("Сесія застаріла. Увійдіть ще раз.");
  }

  if (!res.ok) {
    throw new Error("Не вдалося оновити список бажань.");
  }

  const data = (await res.json()) as { items: number[] };

  return data.items;
}
