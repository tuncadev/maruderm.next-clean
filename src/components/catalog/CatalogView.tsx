"use client";

import "@/app/product-templates.css";
import "@/app/catalog/catalog.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import HolidayDropIn from "@/components/holiday/dropin/HolidayDropIn";
import { useRouter } from "next/navigation";
import type { Catalog } from "@/lib/catalog";
import { toInternalPath } from "@/lib/url";
import {
  PARAM_NAMES,
  priceBuckets,
  buildCatalogLocation,
  cloneState,
  emptyState,
  filterProducts,
  hasResults,
  hasSelections,
  isOptionDisabled,
  parseStateFromParams,
  sortProducts,
  type FilterGroup,
  type FilterState,
  type RawSearchParams,
  type SortKey,
} from "@/lib/catalogFilters";
import CategoryNav from "@/components/catalog/CategoryNav";
import FilterPanel, { type FilterOptionView } from "@/components/catalog/FilterPanel";
import ActiveFilters, { type ActiveFilterChip } from "@/components/catalog/ActiveFilters";
import CatalogToolbar from "@/components/catalog/CatalogToolbar";
import ProductCard from "@/components/ProductCard";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";
import EditorialProductFan from "@/components/catalog/EditorialProductFan";
import CategorySelectionGuide from "@/components/catalog/CategorySelectionGuide";
import { categoryGuideAnchor, getCategoryGuide } from "@/lib/category-guides";

interface CatalogViewProps {
  catalog: Catalog;
  initialCategory: string | null;
  searchParams: RawSearchParams;
}

export default function CatalogView({ catalog, initialCategory, searchParams }: CatalogViewProps) {
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.catalog;

  const { products, categoryOptions, skinTypeOptions, concernOptions, hairNeedOptions } = catalog;

  const { state, sort, search } = useMemo(
    () => parseStateFromParams(searchParams, initialCategory, locale),
    [searchParams, initialCategory, locale],
  );

  const categoryPathBySlug = useMemo(() => {
    const map = new Map<string, string>();
    categoryOptions.forEach((option) => map.set(option.value, toInternalPath(option.url)));
    return map;
  }, [categoryOptions]);

  const activeCategorySlug = state.category.size === 1 ? [...state.category][0] : null;

  const activeCategoryOption = activeCategorySlug
    ? categoryOptions.find((option) => option.value === activeCategorySlug)
    : undefined;

  const title = activeCategoryOption?.label ?? labels.title;
  const categoryGuide = locale === "uk" ? getCategoryGuide(activeCategorySlug) : undefined;
  const description =
    categoryGuide
      ? categoryGuide.intro
      : (activeCategoryOption?.description || "").trim() !== ""
      ? activeCategoryOption!.description
      : labels.description;

  const filteredProducts = useMemo(
    () => sortProducts(filterProducts(products, state, search, locale), sort, locale),
    [products, state, search, sort, locale],
  );

  function applyState(next: FilterState, nextSort: SortKey) {
    const location = buildCatalogLocation(next, nextSort, search, categoryPathBySlug);
    router.push(`${localizePathname(location.pathname, locale)}${location.search}`, { scroll: false });
  }

  const toggleFilter = (group: FilterGroup, value: string) => {
    const next = cloneState(state);
    if (next[group].has(value)) {
      next[group].delete(value);
    } else {
      next[group].add(value);
    }

    if (hasSelections(next) && !hasResults(products, next, search, locale)) {
      return;
    }

    applyState(next, sort);
  };

  const selectCategory = (slug: string) => {
    let next = cloneState(state);
    next.category = new Set(slug ? [slug] : []);

    if (slug && !hasResults(products, next, search, locale)) {
      next = emptyState();
      next.category = new Set([slug]);
    }

    applyState(next, sort);
  };

  const removeFilter = (group: FilterGroup, value: string) => {
    const next = cloneState(state);
    next[group].delete(value);
    applyState(next, sort);
  };

  const clearAll = () => applyState(emptyState(), sort);
  const changeSort = (nextSort: SortKey) => applyState(state, nextSort);

  const optionView = (
    group: FilterGroup,
    options: { value: string; label: string; count: number; depth?: number }[],
  ): FilterOptionView[] =>
    options.map((option) => ({
      value: option.value,
      label: option.label,
      count: option.count,
      depth: option.depth,
      checked: state[group].has(option.value),
      disabled: isOptionDisabled(products, state, search, group, option.value, locale),
    }));

  const localizedPriceBuckets = priceBuckets(locale);
  const priceOptionView: FilterOptionView[] = localizedPriceBuckets.map((bucket) => ({
    value: bucket.value,
    label: bucket.label,
    checked: state.price.has(bucket.value),
    disabled: isOptionDisabled(products, state, search, "price", bucket.value, locale),
  }));

  const filterGroups = [
    {
      key: "category" as const,
      label: labels.category,
      options: optionView("category", categoryOptions),
      defaultOpen: true,
    },
    {
      key: "skinTypes" as const,
      label: labels.skinType,
      options: optionView("skinTypes", skinTypeOptions),
      defaultOpen: true,
    },
    {
      key: "concerns" as const,
      label: labels.skinConcern,
      options: optionView("concerns", concernOptions),
      defaultOpen: false,
    },
    {
      key: "hairNeeds" as const,
      label: labels.hairNeeds,
      options: optionView("hairNeeds", hairNeedOptions),
      defaultOpen: false,
    },
    {
      key: "price" as const,
      label: labels.price,
      options: priceOptionView,
      defaultOpen: true,
    },
  ];

  const labelFor = (group: FilterGroup, value: string): string => {
    const source =
      group === "category"
        ? categoryOptions
        : group === "skinTypes"
          ? skinTypeOptions
          : group === "concerns"
            ? concernOptions
            : group === "hairNeeds"
              ? hairNeedOptions
              : localizedPriceBuckets;

    return source.find((option) => option.value === value)?.label ?? value;
  };

  const activeChips: ActiveFilterChip[] = (Object.keys(PARAM_NAMES) as FilterGroup[]).flatMap(
    (group) =>
      [...state[group]].map((value) => ({ group, value, label: labelFor(group, value) })),
  );

  return (
    <main className="maruderm-catalog">
      <HolidayDropIn placement="catalog_dropin" locale={locale} />
      <section className="catalog-hero">
        <div className="shell">
          <nav className="breadcrumbs" aria-label={labels.breadcrumbs}>
            <Link href={localizePathname("/", locale)}>{dictionary.navigation.home}</Link>
            <span>/</span>
            {activeCategorySlug && (
              <>
                <Link
                  href={localizePathname("/catalog", locale)}
                  onClick={(event) => {
                    event.preventDefault();
                    selectCategory("");
                  }}
                >
                  {dictionary.common.catalog}
                </Link>
                <span>/</span>
              </>
            )}
            <span>{title}</span>
          </nav>
          <div className="catalog-hero__content">
            <div>
              <span className="kicker">{labels.collectionEyebrow}</span>
              <h1>{title}</h1>
              {categoryGuide && activeCategorySlug && (
                <a className="catalog-hero__guide-link" href={`#${categoryGuideAnchor(activeCategorySlug)}`}>
                  Допомога з вибором <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
            <p>{description}</p>
          </div>
        </div>
      </section>

      <CategoryNav
        categories={catalog.navigationCategories}
        activeSlug={activeCategorySlug}
        onSelect={selectCategory}
      />

      <section className="catalog-content">
        <div className="shell catalog-layout">
          <FilterPanel
            groups={filterGroups}
            isOpen={filtersOpen}
            onClose={() => setFiltersOpen(false)}
            onToggleOption={toggleFilter}
            onClearAll={clearAll}
            resultCount={filteredProducts.length}
          />

          <div className="catalog-results">
            <CatalogToolbar
              resultCount={filteredProducts.length}
              sort={sort}
              onSortChange={changeSort}
              onOpenFilters={() => setFiltersOpen(true)}
              activeFilterCount={activeChips.length}
            />
            <ActiveFilters items={activeChips} onRemove={removeFilter} />
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.databaseId} product={product} />
              ))}
              {filteredProducts.length === 0 && (
                <div className="product-grid-empty">
                  <h3>{labels.noResults}</h3>
                  <p>{labels.noResultsHint}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {categoryGuide && activeCategorySlug && (
        <CategorySelectionGuide catalog={catalog} categorySlug={activeCategorySlug} guide={categoryGuide} />
      )}

      <EditorialProductFan
        products={products}
        activeCategorySlug={activeCategorySlug}
        locale={locale}
      />

      <button
        type="button"
        className={`filter-overlay${filtersOpen ? " is-open" : ""}`}
        aria-label={labels.closeFilters}
        onClick={() => setFiltersOpen(false)}
      />
    </main>
  );
}
