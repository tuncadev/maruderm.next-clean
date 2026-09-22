import "server-only";

import type { Locale } from "./config";
import type { StorefrontDictionary } from "./dictionaries/types";

const dictionaryLoaders: Record<
  Locale,
  () => Promise<{ default: StorefrontDictionary }>
> = {
  uk: () => import("./dictionaries/uk"),
  ru: () => import("./dictionaries/ru"),
};

export async function getDictionary(
  locale: Locale,
): Promise<StorefrontDictionary> {
  return (await dictionaryLoaders[locale]()).default;
}
