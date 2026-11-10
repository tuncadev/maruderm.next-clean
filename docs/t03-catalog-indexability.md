# T03 — Catalog query indexability

10 November 2026. Implemented locally on `codex/t03-catalog-tracking-indexability`.

`isCatalogIndexable` in `src/lib/catalogFilters.ts` now supplies the shared query
policy for catalog/category metadata and CollectionPage/breadcrumb structured
data. Canonicals still use the clean localized path. Catalog filtering, sorting,
search parsing and URL construction are unchanged.

| Parameters present | Indexing policy |
| --- | --- |
| None | Preserve the clean page's indexability |
| Only `utm_*` | Preserve the clean page's indexability |
| Only recognized click IDs, optionally with `utm_*` | Preserve the clean page's indexability |
| Filters, search, sort or any unknown parameter | `noindex,follow`, including mixed tracking requests |

Recognized click IDs: `gclid`, `dclid`, `gbraid`, `wbraid`, `srsltid`, `fbclid`,
`msclkid`, `ttclid`, `twclid`, `li_fat_id`, `yclid`. Names are case-sensitive,
matching the storefront query parser. Empty or repeated tracking values remain
tracking-only; empty or repeated state/unknown parameters remain noindex.

The real state inventory from `catalogFilters.ts` is `category`, `skin-type`,
`concern`, `hair-need`, `price`, `search` (alias `s`) and `sort`. Keeping unknown
names noindex avoids opening future or unreviewed facets by accident. Existing
category validity checks remain in effect. This policy does not make an invalid
category indexable.

No new permanent landing pages are created: the card identifies no selected
search intents or approved copy. Worthwhile intents can be implemented as
separately reviewed clean landing pages rather than opening parameter states.

## Validation and limits

- `NODE_OPTIONS=--use-system-ca npm run build` passed, including TypeScript.
- `python3 -B scripts/check-catalog-indexability.py` passed 84 rendered HTTP
  checks against the local production build on `127.0.0.1:3113`. It sampled
  `/catalog` and a real category selected from the sitemap, covering every state
  parameter, each allowed click ID, UTM tracking, empty/repeated parameters,
  unknown names, tracking lookalikes, and mixed requests. Assertions cover HTTP
  200, robots/googlebot index/follow directives, clean canonical equality,
  identical clean/tracking structured data, and CollectionPage suppression for
  noindex states. Evidence: `tmp/t03-indexability/http-checks.json` (uncommitted).
- No browser/visual acceptance or production/search-index checks were performed.
  The Ukrainian-only feature flag and bilingual copy are unchanged.
- This task starts from updated `origin/master`. T01 and T02 remain on separate
  local branches; T02 and T03 both touch the category page, so their eventual
  integration needs review. No branch merge, push or deployment was performed.
- Existing unrelated temporary files remain in stash
  `7483c8f2d9a3749b9579a14333c5037e4b4c054e`, associated with
  `codex/t02-canonical-entity-paths`.

Discovery lesson: inventory paths again after switching branches. Files present
on a prior task branch may be absent from updated master; resolve project
profiles from their actual registry location rather than assuming a local copy.
