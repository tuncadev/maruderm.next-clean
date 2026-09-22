"use client";

import { useState } from "react";
import { ChevronIcon, CloseIcon } from "@/components/icons";
import type { FilterGroup } from "@/lib/catalogFilters";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

export interface FilterOptionView {
  value: string;
  label: string;
  count?: number;
  depth?: number;
  checked: boolean;
  disabled: boolean;
}

interface FilterGroupDef {
  key: FilterGroup;
  label: string;
  options: FilterOptionView[];
  defaultOpen: boolean;
}

interface FilterPanelProps {
  groups: FilterGroupDef[];
  isOpen: boolean;
  onClose: () => void;
  onToggleOption: (group: FilterGroup, value: string) => void;
  onClearAll: () => void;
  resultCount: number;
}

export default function FilterPanel({
  groups,
  isOpen,
  onClose,
  onToggleOption,
  onClearAll,
  resultCount,
}: FilterPanelProps) {
  const { dictionary } = useStorefrontI18n();
  const labels = dictionary.catalog;
  return (
    <aside
      className={`catalog-filters${isOpen ? " is-open" : ""}`}
      aria-label={labels.productFilters}
    >
      <div className="catalog-filters__mobile-head">
        <strong>{labels.filters}</strong>
        <button type="button" aria-label={labels.closeFilters} onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="filter-panel__heading">
        <strong>{labels.filters}</strong>
        <button type="button" onClick={onClearAll}>
          {labels.clearAll}
        </button>
      </div>

      {groups.map((group) => (
        <FilterGroupBlock
          key={group.key}
          def={group}
          onToggleOption={onToggleOption}
        />
      ))}

      <div className="catalog-filters__mobile-action">
        <button className="button button--dark" type="button" onClick={onClose}>
          {labels.showProducts} <span>({resultCount})</span>
        </button>
      </div>
    </aside>
  );
}

function FilterGroupBlock({
  def,
  onToggleOption,
}: {
  def: FilterGroupDef;
  onToggleOption: (group: FilterGroup, value: string) => void;
}) {
  const [open, setOpen] = useState(def.defaultOpen);

  if (def.options.length === 0) return null;

  return (
    <div className={`filter-group${open ? " is-open" : ""}`}>
      <button
        className="filter-group__toggle"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{def.label}</span>
        <ChevronIcon />
      </button>
      <div className="filter-group__body">
        {def.options.map((option) => (
          <label
            key={option.value}
            className={`filter-check${option.disabled ? " is-disabled" : ""}`}
            data-depth={option.depth ?? 0}
          >
            <input
              type="checkbox"
              checked={option.checked}
              disabled={option.disabled}
              onChange={() => onToggleOption(def.key, option.value)}
            />
            <span className="filter-check__box" />
            <span>{option.label}</span>
            {option.count !== undefined && <small>{option.count}</small>}
          </label>
        ))}
      </div>
    </div>
  );
}
