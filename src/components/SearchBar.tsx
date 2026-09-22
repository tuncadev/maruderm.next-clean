"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { SearchCategory } from "@/lib/header";
import type { SearchResult } from "@/lib/search";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { SearchIcon } from "@/components/icons";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";

interface SearchBarProps {
  categories: SearchCategory[];
  locale?: Locale;
}

const MIN_CHARS = 3;
const DEBOUNCE_MS = 300;

export default function SearchBar({
  categories,
  locale = DEFAULT_LOCALE,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { dictionary } = useStorefrontI18n();
  const labels = dictionary.search;

  useEffect(() => {
    const term = query.trim();

    if (term.length < MIN_CHARS) {
      abortRef.current?.abort();
      return;
    }

    const timer = setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);

      fetch(`/api/search?q=${encodeURIComponent(term)}&language=${locale}`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data: { results: SearchResult[] }) => {
          setResults(data.results ?? []);
          setOpen(true);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setResults([]);
        })
        .finally(() => setLoading(false));
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [locale, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showDropdown = open && query.trim().length >= MIN_CHARS;

  return (
    <div className="site-search-wrap" ref={containerRef}>
      <form className="site-search" action={localizePathname("/catalog", locale)} method="get">
        <select name="category" defaultValue="" aria-label={labels.categoryLabel}>
          <option value="">{labels.allCategories}</option>
          {categories.map((category) => (
            <option key={category.databaseId} value={category.slug}>
              {"   ".repeat(category.depth)}
              {category.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="search"
          placeholder={labels.placeholder}
          aria-label={labels.productsLabel}
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => query.trim().length >= MIN_CHARS && setOpen(true)}
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        />
        <button type="submit">
          <SearchIcon />
          {dictionary.common.search}
        </button>
      </form>

      {showDropdown && (
        <div className="search-dropdown" role="listbox">
          {loading && results.length === 0 && (
            <p className="search-dropdown__status">{labels.loading}</p>
          )}
          {!loading && results.length === 0 && (
            <p className="search-dropdown__status">{labels.noResults} «{query.trim()}»</p>
          )}
          {results.map((product) => (
            <Link
              key={product.databaseId}
              href={localizePathname(toInternalPath(product.url), locale)}
              className="search-dropdown__item"
              onClick={() => setOpen(false)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                alt={product.imageAlt}
                loading="lazy"
                {...imageDimensions(product.imageUrl)}
              />
              <span className="search-dropdown__item-copy">
                <strong>{product.name}</strong>
                <span
                  className="search-dropdown__item-price"
                  dangerouslySetInnerHTML={{ __html: product.priceHtml }}
                />
              </span>
            </Link>
          ))}
          {results.length > 0 && (
            <Link
              href={`${localizePathname("/catalog", locale)}?search=${encodeURIComponent(query.trim())}`}
              className="search-dropdown__all"
              onClick={() => setOpen(false)}
            >
              {labels.allResults} «{query.trim()}»
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
