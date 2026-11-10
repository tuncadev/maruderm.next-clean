# T02 — Canonical product and category paths

10 November 2026. Local implementation; no publication or deployment.

Product and category identity comes from the backend, independently of the
requested hierarchy. Only the preferred entity path renders. Recognized short
product/category paths and canonical-language category slugs redirect with 308
to the resolved localized URL, preserving query parameters and repeated values.
An arbitrary prefix such as `report-check` returns a genuine HTTP 404 with the
existing localized error page and `X-Robots-Tag: noindex`. Unknown leaves also
return 404. The six explicit Turkish category redirects are retained unchanged.
No undocumented historical aliases are inferred from arbitrary parent paths.

The shared URL policy removes trailing slashes from entity URLs at the API
boundary and in absolute SEO URLs. This aligns metadata, schema IDs/URLs,
breadcrumbs, sitemap entries and API-backed internal links. Category breadcrumbs
come from resolved category paths rather than untrusted request segments.

## Why validation runs in Proxy

The installed Next.js version streams the loading shell before page/metadata
`notFound()` can change the HTTP status, even with `htmlLimitedBots: /.*/`.
A local HTTP check caught a soft 404 in the first implementation. Proxy now
resolves entity paths before rendering, with the page and metadata retaining
the same validation defensively. Backend failures remain errors, rather than
being misreported as missing entities.

`skipTrailingSlashRedirect` lets Proxy combine alias and slash normalization
into one redirect. A second matcher preserves slash removal for paths excluded
from locale handling, including API/media/machine files. Redirects use standard
`URL` objects: a cloned `NextURL` retains the incoming slash flag and can
redirect back to the same slash-suffixed URL. Targeted HTTP checks caught that
loop before the completed implementation.

## Validation

- `NODE_OPTIONS=--use-system-ca npm run build` passed, including TypeScript.
- `python3 -B scripts/check-canonical-paths.py` passed 49 HTTP assertions against
  the local production build. Covered a nested product and category, preferred
  canonical/schema/breadcrumb agreement, slash removal, short aliases with and
  without slashes, query preservation, invented hierarchies and missing leaves,
  filtered category noindex, all six explicit historical redirects with and
  without slashes, Ukrainian-only locale behavior, and non-entity slash handling.
- The sitemap contains 189 entity URLs (149 products, 40 categories), all without
  trailing slashes. This checks every sitemap entity's URL shape; HTTP content
  checks sample one product and one category, plus historical destinations.
- `node scripts/check-entity-routing.cjs` passed Ukrainian and Russian fixtures,
  including canonical/localized slug aliases, encoded paths, invalid hierarchies,
  unknown entities, query arrays, and preservation of external/media URLs.
- Local HTTP evidence: `tmp/t02-canonical-paths/http-checks.json` (uncommitted).

## Review and publication limits

The Ukrainian-only feature flag is unchanged. Russian route behavior is covered
by fixtures, not an enabled Russian storefront. The owner approved the delivered
work and then explicitly requested completion. No production requests or
search-index checks were performed.

Proxy adds an identity lookup before rendering entity pages; no performance
benchmark is claimed. Existing GraphQL caching remains unchanged.

T01 is verified Done in ClickUp but its implementation is still on local branch
`codex/t01-typed-product-prices`, not master. T02 starts from updated master and
does not modify the price contract or parser. T01 and T02 touch the product
page, so their eventual integration requires review; no conflict resolution or
publication was performed here. T01's WordPress-before-Next publication order
still applies when that separate change is published.

## ClickUp completion and mismatch investigation

The initial evidence update stopped before any write because the old helper
snapshot at `d2050a0` expected list name `Maruderm`. The list is now named
`SEO Tasks`, and space `1500520000105934` is named `Maruderm`. List ID
`1500520000133187`, space/workspace membership, token identity and the T02
card's identity all still match. The old display-name check caused the failure;
the inspected API metadata does not identify who renamed it or when.

Another session had already corrected the actual ignored installation under
`.agents/card-workflows/`. This chat initially missed that change and continued
using the old Git snapshot. The installed helper passed live verification, and
T02 was marked Done on the owner's explicit instruction. Status and the appended
approval, implementation evidence and limitations were read back successfully.
No remote list rename/replacement, additional card claim, push or deployment
was performed.

Discovery lesson: inspect current routing, skill symlinks and the ignored local
installation before loading historical workflow code. Preserve recorded local
workflow decisions across task branches and concurrent sessions.
