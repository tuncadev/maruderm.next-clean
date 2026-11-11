# T06 sitemap URLs and source modification dates

Card: https://app.clickup.com/t/1ampw4u5wz6

The sitemap now removes trailing slashes from page URLs and language alternates,
matching the existing Next.js route policy. The root remains `/`, equivalent to
the origin-only canonical that Next serializes for the homepage. Image URLs keep
their paths and query strings. No redirects, public route definitions, commerce
behavior or language flags change.

`SitemapModificationRepository` reads standard WPGraphQL `modifiedGmt` values
for catalog product IDs, in deduplicated batches of at most 100. It also looks up
matching WordPress content pages using the same source-slug mapping as the HTML
repository, including `umovy-ta-konfidentsiinist` → `terms-and-privacy`. UTC dates
are validated and serialized with an explicit zone. Missing/invalid dates are
omitted; incomplete connections fail instead of silently truncating dates. There
is no request-time or build-time fallback. These source reads use the existing
five-minute GraphQL cache; sitemap route revalidation remains one hour.

WooCommerce's installed product data store updates `post_modified_gmt` on normal
product saves, including price/stock changes. This is an available source edit
time, not a content-diff tracker: no-op saves and other product saves can advance
it too. Direct database writes or stock paths that bypass modification timestamps
cannot be detected by this reader. No backend writes or timestamp backfill ran.

Categories have no native term modification date. Home/static routes and current
informational routes have no reliable matching source edit date, so they omit
`lastmod`. Russian informational copy is local JSON and does not inherit the
Ukrainian page's edit date. When multilingual mode is enabled, products share the
canonical WooCommerce product's date, which covers shared commerce edits but does
not independently track edits to translation presentation posts. The launch flag
remains Ukrainian-only. A future source contract could add authoritative term,
template and translation modification dates without manufacturing them here.

## Validation, 10 November 2026

- `NODE_OPTIONS=--use-system-ca npm run build` passed.
- `node scripts/check-sitemap.cjs` passed targeted fixtures covering canonical
  URL normalization, images, both locale modes, content source aliases, valid and
  invalid UTC dates, unchanged-source stability, 205 IDs across three batches,
  duplicate IDs and rejection of incomplete source connections.
- Local production-build HTTP checks with redirects disabled found 199 unique
  URLs, 149 product dates, 149 image entries, 40 categories, no non-root trailing
  slashes and no Russian URLs/alternates. Repeated XML responses were identical.
- Eight samples returned direct HTTP 200 with matching canonical destinations:
  home, catalog, a nested category, a nested product, contacts, terms/privacy,
  hair analysis and cookie policy. Root canonical comparison accounts for the
  equivalent origin-only and `/` forms. Evidence: `tmp/t06-http-evidence.json`.
- Owner visual acceptance remains pending. No production or search-index checks,
  push, merge or deployment ran.

T02 was verified Done remotely before implementation. Its approved code remains
on `codex/t02-canonical-entity-paths` and is not in the fetched `origin/master`.
T06 starts from updated master and independently normalizes the backend's
preferred URLs. T02 still needs integration review, especially its overlapping
sitemap changes; T06 does not claim to integrate its alias/404 enforcement.

## Validation harness lesson

Use the project's ES2017 target and resolve relative imports from each loaded
module in transpile-based fixtures. Default ES5 transpilation without downlevel
iteration made Set spreading appear empty; resolving `./config` from the harness
instead of the source module then failed. Both harness issues were corrected
before the checks passed. Compare root URL identity allowing Next's equivalent
origin-only canonical serialization.
