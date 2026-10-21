import { BANK_RECIPIENT } from "@/lib/bank-details";

/**
 * National Bank of Ukraine credit-transfer QR (format 002), readable by Ukrainian
 * banking apps. Mirrors the NBU reference example: Win1251 text, CR LF after every
 * line, Base64URL-encoded behind https://bank.gov.ua/qr/.
 */
const NBU_QR_PREFIX = "https://bank.gov.ua/qr/";
const RECIPIENT_MAX_CHARS = 70;
const PURPOSE_MAX_CHARS = 140;
const AMOUNT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;
const ORDER_NUMBER_PATTERN = /^[A-Za-z0-9-]{1,20}$/;

const WIN1251_BYTES: Map<string, number> = (() => {
  const decoder = new TextDecoder("windows-1251");
  const map = new Map<string, number>();
  for (let byte = 0x80; byte <= 0xff; byte++) {
    map.set(decoder.decode(Uint8Array.of(byte)), byte);
  }
  return map;
})();

function encodeWin1251(text: string): Buffer {
  const bytes = Array.from(text, (char) => {
    const code = char.charCodeAt(0);
    return code < 0x80 ? code : WIN1251_BYTES.get(char) ?? 0x3f;
  });
  return Buffer.from(bytes);
}

/** Normalises a decimal amount to the NBU form: "630", "630.5" → "630.50". */
export function parsePaymentAmount(value: unknown): string | null {
  if (typeof value !== "string" || !AMOUNT_PATTERN.test(value)) return null;
  const amount = Number(value);
  if (!(amount > 0)) return null;
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export function parseOrderNumber(value: unknown): string | null {
  return typeof value === "string" && ORDER_NUMBER_PATTERN.test(value) ? value : null;
}

export function paymentPurpose(orderNumber: string | null): string {
  return orderNumber ? `Оплата замовлення № ${orderNumber}` : "Оплата замовлення";
}

export function nbuPaymentUrl({ amount, orderNumber }: { amount: string | null; orderNumber: string | null }): string {
  const lines = [
    "BCD",
    "002",
    "2",
    "UCT",
    "",
    BANK_RECIPIENT.name.slice(0, RECIPIENT_MAX_CHARS),
    BANK_RECIPIENT.iban,
    amount ? `UAH${amount}` : "",
    BANK_RECIPIENT.edrpou,
    "",
    "",
    paymentPurpose(orderNumber).slice(0, PURPOSE_MAX_CHARS),
  ];
  const payload = lines.map((line) => `${line}\r\n`).join("");

  return NBU_QR_PREFIX + encodeWin1251(payload).toString("base64url");
}
