"use client";

import { useState, type ComponentType } from "react";
import {
  AT, BE, BG, CA, CH, CZ, DE, DK, EE, ES, FI, FR, GB, GE, HU, IE, IL, IT, LT, LV, MD, NL, NO, PL, PT, RO, SE, SK, TR, UA, US,
} from "country-flag-icons/react/3x2";
import type { Locale } from "@/i18n/config";
import Select, { type SelectOption } from "@/components/forms/Select";
import { formatNational, joinPhone, nationalDigits, phoneCountries, phoneCountryName, splitPhone, type PhoneCountry } from "@/lib/phone-countries";
import styles from "./phone-field.module.css";

const FLAGS: Record<string, ComponentType> = {
  AT, BE, BG, CA, CH, CZ, DE, DK, EE, ES, FI, FR, GB, GE, HU, IE, IL, IT, LT, LV, MD, NL, NO, PL, PT, RO, SE, SK, TR, UA, US,
};

const COPY = {
  uk: { country: "Код країни", format: "Формат", invalid: "Вкажіть коректний номер телефону." },
  ru: { country: "Код страны", format: "Формат", invalid: "Укажите корректный номер телефона." },
} as const;

function flag(code: string) {
  const Flag = FLAGS[code];
  return Flag ? <span className={styles.flag} aria-hidden="true"><Flag /></span> : null;
}

/** The number format shown under the field: «67 123 45 67» for Ukraine, «123 456 789» style elsewhere. */
function sample(country: PhoneCountry): string {
  return formatNational((country.code === "UA" ? "671234567" : "1234567890123").slice(0, country.digits[1]), country);
}

type Props = {
  id: string;
  label: string;
  value: string;
  locale: Locale;
  onChange: (phone: string) => void;
  invalid?: boolean;
  required?: boolean;
};

/**
 * Phone with a country code picker (flags, Ukraine +380 preselected), ported from BabyKangaroo.
 * The value stays one string such as "+380 67 000 00 00".
 */
export default function PhoneField({ id, label, value, locale, onChange, invalid = false, required = true }: Props) {
  const copy = COPY[locale];
  const [code, setCode] = useState("UA");
  const parsed = splitPhone(value, code);
  const country = value ? parsed.country : phoneCountries.find((item) => item.code === code)!;
  const national = value ? parsed.national : "";
  const options: SelectOption[] = phoneCountries.map((item) => ({
    value: item.code, label: phoneCountryName(item, locale), hint: item.dial, short: item.dial, prefix: flag(item.code),
  }));

  function type(text: string) {
    // A full number (typed or autofilled with +) picks its own country.
    if (text.trim().startsWith("+")) {
      const full = splitPhone(text, code);
      setCode(full.country.code);
      onChange(joinPhone(full.country, nationalDigits(full.national, full.country)));
      return;
    }
    onChange(joinPhone(country, nationalDigits(text, country)));
  }

  function changeCountry(nextCode: string) {
    const next = phoneCountries.find((item) => item.code === nextCode)!;
    setCode(nextCode);
    onChange(joinPhone(next, nationalDigits(national, next)));
  }

  return (
    <div className={styles.field}>
      <label className={styles.caption} htmlFor={id}>{label}</label>
      <div className={styles.row}>
        <Select className={styles.country} label={copy.country} value={country.code} options={options} invalid={invalid} onChange={changeCountry} />
        <input
          id={id}
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required={required}
          className={invalid ? "is-invalid" : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error ${id}-hint` : `${id}-hint`}
          value={formatNational(national, country)}
          onChange={(event) => type(event.target.value)}
        />
      </div>
      {/* The format as a hint, not a placeholder: grey example digits read as an already filled field. */}
      <small className={styles.hint} id={`${id}-hint`}>{copy.format}: {country.dial} {sample(country)}</small>
      {invalid && <small className="checkout-field-error" id={`${id}-error`}>{copy.invalid}</small>}
    </div>
  );
}
