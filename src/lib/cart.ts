import { getSession, basicAuthHeader, clearSession } from "@/lib/session";
import { getCartToken, getCartNonce, storeCartTokens } from "@/lib/cartSession";
import { proxyMediaUrls } from "@/lib/url";
import { sets } from "@/lib/holidaySets";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export interface CartItem {
  holidaySet?: string;
  key: string;
  productId: number;
  name: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  image: string;
  permalink: string;
  priceHtml: string;
  /** Effective unit price for analytics and offer validation, including set savings. */
  unitPrice: number;
  currency: string;
  lineTotalHtml: string;
}

export interface Address {
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email: string;
  phone: string;
}

export interface ShippingRate {
  rateId: string;
  name: string;
  description: string;
  deliveryTime: string;
  priceHtml: string;
  selected: boolean;
}

export interface AppliedCoupon {
  code: string;
  discountHtml: string;
}

export interface Cart {
  paymentMethods: string[];
  items: CartItem[];
  itemsCount: number;
  /** Goods before set and coupon discounts. */
  subtotalHtml: string;
  setDiscountHtml?: string;
  coupons: AppliedCoupon[];
  totalHtml: string;
  /** Order total in major currency units, e.g. "630.00". */
  totalAmount: string;
  needsShipping: boolean;
  shippingRates: ShippingRate[];
  billingAddress: Address;
  shippingAddress: Address;
}

function formatMoney(
  amount: string,
  minorUnit: number,
  symbol: string,
  prefix: string,
  suffix: string,
  decimalSeparator: string,
): string {
  const value = Number(amount) / 10 ** minorUnit;
  const formatted = value.toFixed(minorUnit).replace(".", decimalSeparator);

  return `${prefix}${formatted}${suffix || ` ${symbol}`}`;
}

interface StoreApiPrices {
  price: string;
  currency_code: string;
  currency_minor_unit: number;
  currency_symbol: string;
  currency_prefix: string;
  currency_suffix: string;
  currency_decimal_separator: string;
}

interface StoreApiItem {
  extensions?: { "maruderm-holiday"?: { slug?: string } };
  key: string;
  id: number;
  name: string;
  quantity: number;
  quantity_limits: { minimum: number; maximum: number };
  permalink: string;
  images: { thumbnail: string }[];
  prices: StoreApiPrices;
  totals: {
    line_subtotal: string;
    line_subtotal_tax: string;
    line_total: string;
    line_total_tax: string;
  } & StoreApiPrices;
}

interface StoreApiCoupon {
  code: string;
  totals: { total_discount: string; total_discount_tax: string } & StoreApiPrices;
}

interface StoreApiAddress {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email?: string;
  phone: string;
}

interface StoreApiShippingRate {
  rate_id: string;
  name: string;
  description: string;
  delivery_time: string;
  selected: boolean;
  price: string;
  currency_minor_unit: number;
  currency_symbol: string;
  currency_prefix: string;
  currency_suffix: string;
  currency_decimal_separator: string;
}

interface StoreApiCart {
  payment_methods?: string[];
  items: StoreApiItem[];
  items_count: number;
  coupons?: StoreApiCoupon[];
  totals: { total_price: string; total_items: string; total_items_tax: string } & StoreApiPrices;
  needs_shipping: boolean;
  shipping_rates: { shipping_rates: StoreApiShippingRate[] }[];
  billing_address: StoreApiAddress;
  shipping_address: StoreApiAddress;
}

function mapAddress(address: StoreApiAddress): Address {
  return {
    firstName: address.first_name,
    lastName: address.last_name,
    company: address.company,
    address1: address.address_1,
    address2: address.address_2,
    city: address.city,
    state: address.state,
    postcode: address.postcode,
    country: address.country,
    email: address.email ?? "",
    phone: address.phone,
  };
}

function mapShippingRate(rate: StoreApiShippingRate): ShippingRate {
  return {
    rateId: rate.rate_id,
    name: rate.name,
    description: rate.description,
    deliveryTime: rate.delivery_time,
    selected: rate.selected,
    priceHtml: formatMoney(
      rate.price,
      rate.currency_minor_unit,
      rate.currency_symbol,
      rate.currency_prefix,
      rate.currency_suffix,
      rate.currency_decimal_separator,
    ),
  };
}

function formatPrices(amount: number, prices: StoreApiPrices): string {
  return formatMoney(
    String(amount),
    prices.currency_minor_unit,
    prices.currency_symbol,
    prices.currency_prefix,
    prices.currency_suffix,
    prices.currency_decimal_separator,
  );
}

function lineSubtotal(item: StoreApiItem) {
  return Number(item.totals.line_subtotal) + Number(item.totals.line_subtotal_tax);
}

function lineTotal(item: StoreApiItem) {
  return Number(item.totals.line_total) + Number(item.totals.line_total_tax);
}

function mapCartItem(item: StoreApiItem): CartItem {
  const holidaySet = item.extensions?.["maruderm-holiday"]?.slug || undefined;
  const displayPrice = holidaySet ? lineSubtotal(item) / item.quantity : Number(item.prices.price);
  const effectivePrice = holidaySet ? lineTotal(item) / item.quantity : displayPrice;
  return {
    holidaySet,
    key: item.key,
    productId: item.id,
    name: item.name,
    quantity: item.quantity,
    minQuantity: item.quantity_limits.minimum,
    maxQuantity: item.quantity_limits.maximum,
    image: proxyMediaUrls(item.images[0]?.thumbnail ?? ""),
    permalink: item.permalink,
    priceHtml: formatPrices(displayPrice, item.prices),
    unitPrice: effectivePrice / 10 ** item.prices.currency_minor_unit,
    currency: item.prices.currency_code,
    lineTotalHtml: formatPrices(lineSubtotal(item), item.totals),
  };
}

function mapCart(data: StoreApiCart): Cart {
  // Use the actual gross line amounts, including quantities, in minor currency units.
  // The payable total already includes these savings and any regular coupons.
  const setDiscount = data.items.reduce(
    (sum, item) => item.extensions?.["maruderm-holiday"]?.slug ? sum + lineSubtotal(item) - lineTotal(item) : sum,
    0,
  );
  return {
    paymentMethods: data.payment_methods ?? [],
    itemsCount: data.items_count,
    subtotalHtml: formatPrices(Number(data.totals.total_items) + Number(data.totals.total_items_tax), data.totals),
    setDiscountHtml: setDiscount > 0 ? formatPrices(setDiscount, data.totals) : undefined,
    coupons: (data.coupons ?? []).map((coupon) => ({
      code: coupon.code,
      discountHtml: formatPrices(
        Number(coupon.totals.total_discount) + Number(coupon.totals.total_discount_tax),
        coupon.totals,
      ),
    })),
    totalHtml: formatMoney(
      data.totals.total_price,
      data.totals.currency_minor_unit,
      data.totals.currency_symbol,
      data.totals.currency_prefix,
      data.totals.currency_suffix,
      data.totals.currency_decimal_separator,
    ),
    totalAmount: (Number(data.totals.total_price) / 10 ** data.totals.currency_minor_unit).toFixed(data.totals.currency_minor_unit),
    needsShipping: data.needs_shipping,
    shippingRates: (data.shipping_rates[0]?.shipping_rates ?? []).map(mapShippingRate),
    billingAddress: mapAddress(data.billing_address),
    shippingAddress: mapAddress(data.shipping_address),
    items: data.items.map(mapCartItem),
  };
}

export class StoreApiError extends Error {
  constructor(message: string, readonly code: string, readonly status: number) {
    super(message);
    this.name = "StoreApiError";
  }
}

export async function storeApiRawRequest<T>(
  path: string,
  init: RequestInit & { needsNonce?: boolean } = {},
): Promise<T> {
  return requestStoreApi<T>(path, init, true);
}

async function requestStoreApi<T>(
  path: string,
  init: RequestInit & { needsNonce?: boolean },
  canRefreshNonce: boolean,
): Promise<T> {
  let cartNonce = await getCartNonce();

  // Mutations need a nonce tied to the current cart/session. On a brand new
  // session there isn't one yet, so establish it with a GET first.
  if (init.needsNonce && !cartNonce) {
    await requestStoreApi("/cart", {}, false);
    cartNonce = await getCartNonce();
  }

  // Bootstrap can establish a guest cart token or clear an expired login.
  const [session, cartToken] = await Promise.all([getSession(), getCartToken()]);
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");

  if (session) {
    headers.set("Authorization", basicAuthHeader(session));
  } else if (cartToken) {
    headers.set("Cart-Token", cartToken);
  }

  if (init.needsNonce && cartNonce) {
    headers.set("Nonce", cartNonce);
  }

  const res = await fetch(`${WORDPRESS_URL}/wp-json/wc/store/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  await storeCartTokens(res.headers);

  const errorBody = !res.ok
    ? await res.json().catch(() => ({ message: `HTTP ${res.status}` }))
    : null;
  const nonceRejected = (res.status === 401 || res.status === 403)
    && (errorBody?.code === "woocommerce_rest_invalid_nonce"
      || errorBody?.code === "woocommerce_rest_missing_nonce");

  // Woo rejects these requests before running the mutation. Refresh the nonce
  // in the same session and retry once; never retry payment/network failures.
  if (nonceRejected && init.needsNonce && canRefreshNonce) {
    await requestStoreApi("/cart", {}, false);
    return requestStoreApi<T>(path, init, false);
  }

  if (res.status === 401 && session && !nonceRejected) {
    // The stored Application Password no longer works (revoked, account
    // deleted). Clear the zombie session and retry once as a guest so the
    // request still succeeds instead of failing outright.
    await clearSession();
    return requestStoreApi<T>(path, init, canRefreshNonce);
  }

  if (!res.ok) {
    throw new StoreApiError(errorBody?.message ?? `Store API request failed (${res.status})`, errorBody?.code ?? "", res.status);
  }

  return (await res.json()) as T;
}

async function storeApiRequest(
  path: string,
  init: RequestInit & { needsNonce?: boolean } = {},
): Promise<Cart> {
  return mapCart(await storeApiRawRequest<StoreApiCart>(path, init));
}

export async function getCart(): Promise<Cart> {
  return storeApiRequest("/cart");
}

export async function addToCart(productId: number, quantity = 1): Promise<Cart> {
  return storeApiRequest("/cart/add-item", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ id: productId, quantity }),
  });
}

// WooCommerce owns the lineup and prices. Send the displayed offer as a
// precondition so stale storefront code cannot add a different set or price.
export async function changeHolidaySet(slug: string, quantity?: number): Promise<Cart> {
  const set = sets.find((entry) => entry.slug === slug);
  if (!set || (quantity !== undefined && (!Number.isSafeInteger(quantity) || quantity < 0))) {
    throw new StoreApiError("Invalid set", "maruderm_set_unavailable", 400);
  }
  const productIds = set.items.map(([id]) => id);
  const cart = await storeApiRequest("/cart/extensions", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({
      namespace: "maruderm-holiday",
      data: { slug, quantity, expectedPrice: set.price, productIds },
    }),
  });
  const lines = cart.items.filter((line) => line.holidaySet === slug);
  const expected = quantity ?? lines[0]?.quantity;
  if (expected === 0 ? lines.length !== 0 : (
    !expected || lines.length !== productIds.length ||
    !productIds.every((id) => lines.some((line) => line.productId === id && line.quantity === expected && line.currency === "UAH")) ||
    lines.reduce((sum, line) => sum + Math.round(line.unitPrice * 100), 0) !== set.price * 100
  )) {
    throw new StoreApiError("Unexpected set response", "maruderm_set_mismatch", 502);
  }
  return cart;
}

export async function updateCartItem(key: string, quantity: number): Promise<Cart> {
  if (key.startsWith("holiday:")) return changeHolidaySet(key.slice(8), quantity);
  return storeApiRequest("/cart/update-item", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ key, quantity }),
  });
}

export async function removeCartItem(key: string): Promise<Cart> {
  if (key.startsWith("holiday:")) return changeHolidaySet(key.slice(8), 0);
  return storeApiRequest("/cart/remove-item", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ key }),
  });
}

export async function applyCoupon(code: string): Promise<Cart> {
  return storeApiRequest("/cart/apply-coupon", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ code }),
  });
}

export async function removeCoupon(code: string): Promise<Cart> {
  return storeApiRequest("/cart/remove-coupon", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ code }),
  });
}

function addressPayload(address: Partial<Address>): Record<string, string> {
  return {
    first_name: address.firstName ?? "",
    last_name: address.lastName ?? "",
    company: address.company ?? "",
    address_1: address.address1 ?? "",
    address_2: address.address2 ?? "",
    city: address.city ?? "",
    state: address.state ?? "",
    postcode: address.postcode ?? "",
    country: address.country ?? "UA",
    ...(address.email !== undefined ? { email: address.email } : {}),
    phone: address.phone ?? "",
  };
}

export async function updateCustomerAddress(input: {
  billing: Address;
  shipping: Address;
}): Promise<Cart> {
  return storeApiRequest("/cart/update-customer", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({
      billing_address: addressPayload(input.billing),
      shipping_address: addressPayload(input.shipping),
    }),
  });
}

export async function selectShippingRate(rateId: string): Promise<Cart> {
  return storeApiRequest("/cart/select-shipping-rate", {
    method: "POST",
    needsNonce: true,
    body: JSON.stringify({ rate_id: rateId }),
  });
}
