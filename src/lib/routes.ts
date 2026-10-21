export const TERMS_AND_PRIVACY_SLUG = "umovy-ta-konfidentsiinist";
export const TERMS_AND_PRIVACY_PATH = `/${TERMS_AND_PRIVACY_SLUG}`;
export const BANK_DETAILS_SLUG = "rekvizyty";
export const BANK_DETAILS_PATH = `/${BANK_DETAILS_SLUG}`;

/** /rekvizyty link that pre-fills the payment QR with an order's number and amount. */
export function bankDetailsQuery({ orderNumber, amount }: { orderNumber: string; amount: string }): string {
  return `?${new URLSearchParams({ order: orderNumber, amount }).toString()}`;
}
