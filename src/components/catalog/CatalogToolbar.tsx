import { FilterIcon } from "@/components/icons";
import { SORT_OPTIONS, type SortKey } from "@/lib/catalogFilters";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

interface CatalogToolbarProps {
  resultCount: number;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
}

export default function CatalogToolbar({
  resultCount,
  sort,
  onSortChange,
  onOpenFilters,
  activeFilterCount,
}: CatalogToolbarProps) {
  const { dictionary } = useStorefrontI18n();
  const labels = dictionary.catalog;
  const sortLabels: Record<SortKey, string> = {
    popular: labels.sortFeatured,
    newest: labels.sortNewest,
    "price-asc": labels.sortPriceAsc,
    "price-desc": labels.sortPriceDesc,
    name: labels.sortName,
  };
  return (
    <div className="catalog-toolbar">
      <div>
        <button className="mobile-filter-button" type="button" onClick={onOpenFilters}>
          <FilterIcon /> {labels.filters} {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
        </button>
        <p>
          <strong>{resultCount}</strong> {labels.products}
        </p>
      </div>
      <label className="catalog-sort">
        <span>{labels.sort}</span>
        <select value={sort} onChange={(event) => onSortChange(event.target.value as SortKey)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {sortLabels[option.value]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
