"use client";

import { useEffect, useRef, useState } from "react";
import { searchNovaPoshtaCitiesAction, searchNovaPoshtaWarehousesAction } from "@/app/actions/novaPoshta";
import type { NovaPoshtaCity, NovaPoshtaWarehouse } from "@/lib/novaPoshta";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import RecoveryMessage from "@/components/errors/RecoveryMessage";

const DEBOUNCE_MS = 300;

export default function NovaPoshtaPicker({
  city,
  warehouse,
  onCityChange,
  onWarehouseChange,
}: {
  city: NovaPoshtaCity | null;
  warehouse: NovaPoshtaWarehouse | null;
  onCityChange: (city: NovaPoshtaCity | null) => void;
  onWarehouseChange: (warehouse: NovaPoshtaWarehouse | null) => void;
}) {
  const { locale, dictionary } = useStorefrontI18n();
  const [failed, setFailed] = useState(false);
  const labels = dictionary.ui;
  const [cityQuery, setCityQuery] = useState(city?.name ?? "");
  const [cityResults, setCityResults] = useState<NovaPoshtaCity[]>([]);
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement>(null);

  const [warehouseQuery, setWarehouseQuery] = useState(warehouse?.name ?? "");
  const [warehouseResults, setWarehouseResults] = useState<NovaPoshtaWarehouse[]>([]);
  const [warehouseOpen, setWarehouseOpen] = useState(false);
  const [warehouseLoading, setWarehouseLoading] = useState(false);
  const warehouseFieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = cityQuery.trim();

    if (city && term === city.name) return;
    if (term.length < 2) return;

    const timer = setTimeout(() => {
      searchNovaPoshtaCitiesAction(term).then((items) => {
        setFailed(false);
        setCityResults(items);
        setCityOpen(true);
      }).catch(() => { setCityResults([]); setFailed(true); });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityQuery]);

  const visibleCityResults = cityQuery.trim().length < 2 ? [] : cityResults;

  useEffect(() => {
    if (!city) return;

    const term = warehouseQuery.trim();

    if (warehouse && term === warehouse.name) return;

    const timer = setTimeout(() => {
      setWarehouseLoading(true);
      searchNovaPoshtaWarehousesAction(city.ref, term, 1)
        .then((result) => {
          setFailed(false);
          setWarehouseResults(result.items);
          setWarehouseOpen(true);
        })
        .catch(() => { setWarehouseResults([]); setFailed(true); })
        .finally(() => setWarehouseLoading(false));
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warehouseQuery, city]);

  const visibleWarehouseResults = city ? warehouseResults : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (cityRef.current && !cityRef.current.contains(event.target as Node)) setCityOpen(false);
      if (warehouseFieldRef.current && !warehouseFieldRef.current.contains(event.target as Node)) {
        setWarehouseOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function selectCity(next: NovaPoshtaCity) {
    onCityChange(next);
    setCityQuery(next.name);
    setCityOpen(false);

    if (warehouse) {
      onWarehouseChange(null);
      setWarehouseQuery("");
    }
  }

  function selectWarehouse(next: NovaPoshtaWarehouse) {
    onWarehouseChange(next);
    setWarehouseQuery(next.name);
    setWarehouseOpen(false);
  }

  return (
    <div className="np-picker">
      {failed && <RecoveryMessage locale={locale} />}
      <div className="np-picker__field" ref={cityRef}>
        <label>
          <span>{labels.city}</span>
          <input
            type="text"
            required
            autoComplete="off"
            placeholder={labels.cityPlaceholder}
            value={cityQuery}
            onChange={(event) => {
              setCityQuery(event.target.value);
              if (city) onCityChange(null);
            }}
            onFocus={() => visibleCityResults.length > 0 && setCityOpen(true)}
          />
        </label>
        {cityOpen && visibleCityResults.length > 0 && (
          <div className="np-picker__dropdown" role="listbox">
            {visibleCityResults.map((item) => (
              <button type="button" key={item.ref} onClick={() => selectCity(item)}>
                {item.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="np-picker__field" ref={warehouseFieldRef}>
        <label>
          <span>{labels.npBranch}</span>
          <input
            type="text"
            required
            autoComplete="off"
            disabled={!city}
            placeholder={city ? labels.branchPlaceholder : labels.chooseCityFirst}
            value={warehouseQuery}
            onChange={(event) => {
              setWarehouseQuery(event.target.value);
              if (warehouse) onWarehouseChange(null);
            }}
            onFocus={() => city && setWarehouseOpen(true)}
          />
        </label>
        {warehouseOpen && city && (
          <div className="np-picker__dropdown" role="listbox">
            {warehouseLoading && <p className="np-picker__status">{labels.searching}</p>}
            {!warehouseLoading && visibleWarehouseResults.length === 0 && (
              <p className="np-picker__status">{labels.noBranches}</p>
            )}
            {visibleWarehouseResults.map((item) => (
              <button type="button" key={item.ref} onClick={() => selectWarehouse(item)}>
                {item.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
