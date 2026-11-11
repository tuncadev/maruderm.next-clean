# T14 — Missing general-page HTTP responses

11 November 2026. Local delivery; production verification awaits separately
authorized publication.

## Cause and implementation

The built storefront returned HTTP 200 for `/seo-check-missing-page`. The
`/[slug]` route rejected unknown content through `notFound()` below the root
loading boundary, after streaming could commit 200. Its missing-page metadata
also emitted a canonical for the nonexistent URL.

Proxy now rejects unsupported single-segment general slugs before rendering,
using the same localized `/_not-found` rewrite, initial 404 status and noindex
header as T13. There is no second recovery component or backend lookup.
The content repository and Proxy share `CONTENT_PAGE_SLUGS` from `routes.ts`.
Dedicated top-level routes and public files pass through unchanged; update
`NON_CONTENT_SLUGS` when adding one. Nested paths retain their existing routing.
Explicit redirects run before Proxy; slash and locale redirects retain their
existing policy. Missing-content metadata calls `notFound()` rather than
creating a canonical for a nonexistent page.

The Ukrainian-only launch flag remains unchanged. The shared recovery component
and its Ukrainian/Russian copy are unchanged, and locale request headers still
follow the existing locale-selection path.

## Validation

`NODE_OPTIONS=--use-system-ca npm run build` passed, including TypeScript.
The resulting production build ran at `127.1.10.52:3133`, reproducing the
non-default hosting loopback binding that exposed T13's rewrite issue.

`python3 -B scripts/check-missing-pages.py` passed 42 targeted GET cases:

- `/seo-check-missing-page` and `/t14-nonexistent-c7e29b6f` return initial 404
  for plain, query, forwarded-HTTPS and RSC requests. Both have Ukrainian
  recovery, noindex, no canonical, no page/product/category/breadcrumb schema
  and no checked server exception markers.
- Trailing slashes return 308 to the slashless URL, preserving repeated query
  parameters; the destination cases return 404. Russian prefixes and explicit
  language queries keep the Ukrainian-only redirects.
- All six supported content pages and `/pro-prodavtsia` return 200 with their
  expected canonical; their slash variants preserve the existing 308 policy.
- Legacy legal-page redirects, the checkout route handler and sampled public
  files retain their expected behavior. Missing product/category controls still
  use the shared 404 recovery path.

Evidence is in `tmp/t14-general-page-404/http-checks.json`; baseline markup,
build output and runtime output are in the same project-local directory.
The runtime log contained no proxy/connection errors. No browser checks were
performed; visual acceptance belongs to the owner. After authorized publication,
repeat the two missing-page GETs and query/slash controls against production,
along with valid content/seller/redirect controls. Local results do not establish
production behavior or Google indexing state.

## Implementation lesson

An initial `dynamicParams = false` experiment built successfully but still
returned 200 with the nonexistent canonical on this dynamically rendered route.
It was removed in favor of the shared pre-render rewrite. Routing options need
HTTP verification with the actual loading and locale behavior. Inventory bundled
Next guide paths and bound discovery reads individually.
