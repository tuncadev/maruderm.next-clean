import type { CatalogProduct } from "@/lib/catalog";
import type { Locale } from "@/i18n/config";

export type FilterGroup = "category" | "skinTypes" | "concerns" | "hairNeeds" | "price";

export const PARAM_NAMES: Record<FilterGroup, string> = {
  category: "category",
  skinTypes: "skin-type",
  concerns: "concern",
  hairNeeds: "hair-need",
  price: "price",
};

export type FilterState = Record<FilterGroup, Set<string>>;

const PRICE_BUCKETS_UK: { value: string; label: string }[] = [
  { value: "0-500", label: "До 500 ₴" },
  { value: "500-800", label: "500–800 ₴" },
  { value: "800-1200", label: "800–1200 ₴" },
  { value: "1200-999999", label: "Від 1200 ₴" },
];

export function priceBuckets(locale: Locale): { value: string; label: string }[] {
  if (locale === "uk") return PRICE_BUCKETS_UK;
  return PRICE_BUCKETS_UK.map((bucket, index) => ({
    ...bucket,
    label: ["До 500 ₴", "500–800 ₴", "800–1200 ₴", "От 1200 ₴"][index],
  }));
}

export type SortKey = "popular" | "newest" | "price-asc" | "price-desc" | "name";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "popular", label: "За популярністю" },
  { value: "newest", label: "Спочатку нові" },
  { value: "price-asc", label: "Від дешевих" },
  { value: "price-desc", label: "Від дорогих" },
  { value: "name", label: "За назвою" },
];

export function emptyState(): FilterState {
  return {
    category: new Set(),
    skinTypes: new Set(),
    concerns: new Set(),
    hairNeeds: new Set(),
    price: new Set(),
  };
}

export function cloneState(state: FilterState): FilterState {
  return {
    category: new Set(state.category),
    skinTypes: new Set(state.skinTypes),
    concerns: new Set(state.concerns),
    hairNeeds: new Set(state.hairNeeds),
    price: new Set(state.price),
  };
}

function fieldForGroup(group: FilterGroup): keyof CatalogProduct | null {
  switch (group) {
    case "category":
      return "categorySlugs";
    case "skinTypes":
      return "skinTypeSlugs";
    case "concerns":
      return "concernSlugs";
    case "hairNeeds":
      return "hairNeedSlugs";
    default:
      return null;
  }
}

function matchesAny(available: string[], selected: Set<string>): boolean {
  if (selected.size === 0) return true;
  for (const value of selected) {
    if (available.includes(value)) return true;
  }
  return false;
}

function matchesPrice(product: CatalogProduct, selected: Set<string>): boolean {
  if (selected.size === 0) return true;
  if (!product.inStock || !product.purchasable || product.price === null) return false;

  for (const range of selected) {
    const [min, max] = range.split("-").map(Number);
    if (product.price >= min && product.price <= max) return true;
  }

  return false;
}

export function matchesProduct(
  product: CatalogProduct,
  state: FilterState,
  search: string,
  locale: Locale,
): boolean {
  if ((!product.inStock || !product.purchasable) && state.category.size === 0) return false;
  if (!matchesAny(product.categorySlugs, state.category)) return false;
  if (!matchesAny(product.skinTypeSlugs, state.skinTypes)) return false;
  if (!matchesAny(product.concernSlugs, state.concerns)) return false;
  if (!matchesAny(product.hairNeedSlugs, state.hairNeeds)) return false;
  if (!matchesPrice(product, state.price)) return false;
  const term = search.trim().toLocaleLowerCase(locale);
  if (
    term &&
    !product.name.toLocaleLowerCase(locale).includes(term) &&
    !(product.sku ?? "").toLocaleLowerCase(locale).includes(term)
  ) return false;

  return true;
}

export function filterProducts(
  products: CatalogProduct[],
  state: FilterState,
  search: string,
  locale: Locale,
): CatalogProduct[] {
  return products.filter((product) => matchesProduct(product, state, search, locale));
}

export function hasResults(
  products: CatalogProduct[],
  state: FilterState,
  search: string,
  locale: Locale,
): boolean {
  return products.some((product) => matchesProduct(product, state, search, locale));
}

export function hasSelections(state: FilterState): boolean {
  return Object.values(state).some((selected) => selected.size > 0);
}

export function isOptionDisabled(
  products: CatalogProduct[],
  state: FilterState,
  search: string,
  group: FilterGroup,
  value: string,
  locale: Locale,
): boolean {
  if (state[group].has(value)) return false;
  if (fieldForGroup(group) === null) return false;

  const candidate = cloneState(state);
  candidate[group] = new Set([value]);

  return !hasResults(products, candidate, search, locale);
}

function comparePrice(a: CatalogProduct, b: CatalogProduct, direction: number): number {
  const aHas = a.price !== null;
  const bHas = b.price !== null;

  if (aHas !== bHas) return aHas ? -1 : 1;

  return aHas ? direction * ((a.price as number) - (b.price as number)) : 0;
}

function compareStock(a: CatalogProduct, b: CatalogProduct): number {
  if (a.inStock === b.inStock) return 0;
  return a.inStock ? -1 : 1;
}

const sorters = (locale: Locale): Record<SortKey, (a: CatalogProduct, b: CatalogProduct) => number> => ({
  popular: (a, b) => b.popularity - a.popularity || b.createdTimestamp - a.createdTimestamp,
  newest: (a, b) => b.createdTimestamp - a.createdTimestamp,
  "price-asc": (a, b) => comparePrice(a, b, 1),
  "price-desc": (a, b) => comparePrice(a, b, -1),
  name: (a, b) => a.name.localeCompare(b.name, locale),
});

export function sortProducts(products: CatalogProduct[], sort: SortKey, locale: Locale): CatalogProduct[] {
  const localeSorters = sorters(locale);
  const sorter = localeSorters[sort] ?? localeSorters.popular;
  return [...products].sort((a, b) => compareStock(a, b) || sorter(a, b));
}

export interface CatalogLocation {
  pathname: string;
  search: string;
}

export function buildCatalogLocation(
  state: FilterState,
  sort: SortKey,
  search: string,
  categoryPathBySlug: Map<string, string>,
): CatalogLocation {
  const selectedCategories = [...state.category];
  const pathname =
    selectedCategories.length === 1
      ? (categoryPathBySlug.get(selectedCategories[0]) ?? "/catalog")
      : "/catalog";

  const params = new URLSearchParams();
  if (search) params.set("search", search);

  (Object.keys(PARAM_NAMES) as FilterGroup[]).forEach((group) => {
    const selected = [...state[group]];
    if (selected.length && !(group === "category" && selected.length === 1)) {
      params.set(PARAM_NAMES[group], selected.join(","));
    }
  });

  if (sort !== "popular") params.set("sort", sort);

  const qs = params.toString();
  return { pathname, search: qs ? `?${qs}` : "" };
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const TRACKING_CLICK_IDS = new Set([
  "gclid", "dclid", "gbraid", "wbraid", "srsltid",
  "fbclid", "msclkid", "ttclid", "twclid", "li_fat_id", "yclid",
]);

/** Query policy only; callers must still validate the category itself. */
export function isCatalogIndexable(searchParams: RawSearchParams): boolean {
  return Object.entries(searchParams).every(([name, value]) => {
    if (value === undefined) return true;
    // Tracking never changes the catalog selection. Keep unknown parameters
    // noindex, like PARAM_NAMES filters, search/s and sort, until reviewed.
    return name.startsWith("utm_") || TRACKING_CLICK_IDS.has(name);
  });
}

function readParam(searchParams: RawSearchParams, key: string): string {
  const value = searchParams[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseStateFromParams(
  searchParams: RawSearchParams,
  initialCategory: string | null,
  locale: Locale,
): { state: FilterState; sort: SortKey; search: string } {
  const state = emptyState();

  (Object.keys(PARAM_NAMES) as FilterGroup[]).forEach((group) => {
    const raw = readParam(searchParams, PARAM_NAMES[group]);
    raw
      .split(",")
      .filter(Boolean)
      .forEach((value) => state[group].add(value));
  });

  if (state.category.size === 0 && initialCategory) {
    state.category.add(initialCategory);
  }

  const sortParam = readParam(searchParams, "sort");
  const sort: SortKey = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as SortKey)
    : "popular";

  const search = (
    readParam(searchParams, "search") || readParam(searchParams, "s")
  ).toLocaleLowerCase(locale);

  return { state, sort, search };
}
