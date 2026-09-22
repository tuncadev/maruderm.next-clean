import { CloseIcon } from "@/components/icons";
import type { FilterGroup } from "@/lib/catalogFilters";

export interface ActiveFilterChip {
  group: FilterGroup;
  value: string;
  label: string;
}

interface ActiveFiltersProps {
  items: ActiveFilterChip[];
  onRemove: (group: FilterGroup, value: string) => void;
}

export default function ActiveFilters({ items, onRemove }: ActiveFiltersProps) {
  if (items.length === 0) return null;

  return (
    <div className="active-filters">
      {items.map((item) => (
        <button
          key={`${item.group}:${item.value}`}
          className="active-filter"
          type="button"
          onClick={() => onRemove(item.group, item.value)}
        >
          {item.label}
          <CloseIcon />
        </button>
      ))}
    </div>
  );
}
