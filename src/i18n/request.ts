import "server-only";

import { headers } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_REQUEST_HEADER,
  type Locale,
  isMultilingualEnabled,
  normalizeLocale,
} from "./config";

export async function getRequestLocale(): Promise<Locale> {
  if (!isMultilingualEnabled()) {
    return DEFAULT_LOCALE;
  }

  const requestHeaders = await headers();
  return normalizeLocale(requestHeaders.get(LOCALE_REQUEST_HEADER));
}
