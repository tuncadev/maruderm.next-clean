import type { Locale } from "@/i18n/config";

export interface BankDetailRow {
  label: string;
  value: string;
}

// Client-approved payment details (2026-10-21), shown verbatim on /rekvizyty and
// in the checkout bank-transfer option. WooCommerce BACS settings have no field
// for ЄДРПОУ, so these are kept here as the single source.
export const BANK_RECIPIENT = {
  name: "ТОВ «ХЗЛ ГЛОБАЛ»",
  edrpou: "46338677",
  iban: "UA223348510000000026006349532",
  bank: "АТ «ПУМБ»",
  mfo: "334851",
} as const;

const BANK_DETAILS: { label: Record<Locale, string>; value: string }[] = [
  { label: { uk: "Отримувач", ru: "Получатель" }, value: BANK_RECIPIENT.name },
  { label: { uk: "ЄДРПОУ", ru: "ЕГРПОУ" }, value: BANK_RECIPIENT.edrpou },
  { label: { uk: "IBAN", ru: "IBAN" }, value: BANK_RECIPIENT.iban },
  { label: { uk: "Банк", ru: "Банк" }, value: BANK_RECIPIENT.bank },
  { label: { uk: "МФО", ru: "МФО" }, value: BANK_RECIPIENT.mfo },
];

export function bankDetailRows(locale: Locale): BankDetailRow[] {
  return BANK_DETAILS.map((row) => ({ label: row.label[locale], value: row.value }));
}
