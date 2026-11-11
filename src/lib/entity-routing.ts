import "server-only";
import { notFound, permanentRedirect } from "next/navigation";
import { resolveProductEntity, resolveCategoryEntity } from "@/lib/entity-resolution";
import { matchesEntityPath } from "@/lib/entity-paths";
import { localizePathname } from "@/i18n/pathname";
import type { Locale } from "@/i18n/config";
import type { RawSearchParams } from "@/lib/catalogFilters";

function enforcePath(requested: string, preferred: string, aliases: string[], searchParams: RawSearchParams) {
  if (matchesEntityPath(requested, preferred)) return;
  if (!aliases.some((alias) => matchesEntityPath(requested, alias))) notFound();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    for (const entry of Array.isArray(value) ? value : value === undefined ? [] : [value]) {
      query.append(key, entry);
    }
  }
  permanentRedirect(`${preferred}${query.size ? `?${query}` : ""}`);
}

/** Both metadata and rendering must reject invalid paths before emitting entity data. */
export async function resolveProductRoute(slug: string[], locale: Locale, searchParams: RawSearchParams) {
  const entity = await resolveProductEntity(slug, locale);
  if (!entity) notFound();
  enforcePath(localizePathname(`/tovar/${slug.join("/")}`, locale), entity.path, entity.aliases, searchParams);
  return entity;
}

export async function resolveCategoryRoute(slug: string[], locale: Locale, searchParams: RawSearchParams) {
  const entity = await resolveCategoryEntity(slug, locale);
  if (!entity) notFound();
  enforcePath(localizePathname(`/catalog/${slug.join("/")}`, locale), entity.path, entity.aliases, searchParams);
  return entity;
}
