import { cookies } from "next/headers";

const CART_TOKEN_COOKIE = "maruderm_cart_token";
const CART_NONCE_COOKIE = "maruderm_cart_nonce";

export async function getCartToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(CART_TOKEN_COOKIE)?.value;
}

export async function getCartNonce(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(CART_NONCE_COOKIE)?.value;
}

async function setCookie(name: string, value: string): Promise<void> {
  const store = await cookies();
  store.set(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function storeCartTokens(headers: Headers): Promise<void> {
  const token = headers.get("cart-token");
  const nonce = headers.get("nonce");

  if (token) await setCookie(CART_TOKEN_COOKIE, token);
  if (nonce) await setCookie(CART_NONCE_COOKIE, nonce);
}
