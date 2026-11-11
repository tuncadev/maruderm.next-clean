# T12 catalog delivery, 11 November 2026

The shared ProductCard now requests decorative promotional artwork only when
a fine mouse pointer enters the card or its image link receives focus. The
requested image loads eagerly and stays mounted for subsequent interactions.
Promotional text, primary images, product links, prices, stock messaging,
wishlist and cart controls retain their initial server-rendered behavior.
Touch pointer entry alone does not request artwork that the touch layout hides.
The shared change also applies to cards outside the catalog.

## Baseline and decision

Before implementation, an authorized public GET of the production `/catalog`
returned 95,459 gzip body bytes, 1,019,734 decoded UTF-8 bytes (935,511 characters),
162 product href occurrences and 170 image elements, including 81 hidden promo
images. Those counts are not unique products or Core Web Vitals. A direct
headless production navigation did not render the catalog and was discarded;
its apparent fast timing is invalid.

The controlled local baseline uses the production build of `0fa43cc` and the
configured local WordPress backend. It renders 81 cards (76 grid products plus
5 editorial cards). The full catalog serialized across the client boundary
contains 149 products; RSC script elements account for about 406 KB decoded.
The complete catalog remains necessary for the current filter availability,
search, sorting and editorial selection behavior. No fields or records were
removed speculatively. The root deliberately excludes unavailable products;
category pages retain them.

Profiling found opacity-hidden promo images loading beside visible primary
images. Ordinary lazy loading does not defer these until hover. Initial image
requests, rather than the gzip HTML body alone, justified deferring this artwork
first. Primary image responsive sizes/srcsets were inspected and left unchanged;
no measured sizing adjustment was established in this comparison.

Server pagination/progressive delivery was considered. It would require moving
filter availability and editorial selection out of the full-catalog client
boundary and reviewing pagination metadata against T03's deliberate query
noindex policy. It remains a separate possible improvement if subsequent field
evidence warrants it. This change introduces no pagination or discovery barrier.

## Controlled comparison

Same machine, Chrome for Testing 151.0.7922.34 (Playwright chromium-1234), fresh browser context per
run, DPR 2, mobile 390 × 844 with touch or desktop 1440 × 900, no artificial
network/CPU throttling, local production server on port 3212. Optimizer/server
caches were warm; browser contexts were cold. Runs were sequential and settled
for network idle plus three seconds. Analytics/advertising collection and script
destinations were blocked in both variants. These are single-run diagnostics,
not a mobile network simulation, Lighthouse score or field measurement.

| Measurement | Before | After |
| --- | ---: | ---: |
| Local gzip HTML body | 102,824 B | 95,690 B (−6.9%) |
| Local decoded HTML | 1,015,361 B | 848,250 B (−16.5%) |
| Mobile initial image transfer | 139,145 B | 89,707 B (−35.5%) |
| Desktop initial image transfer | 381,183 B | 133,695 B (−64.9%) |
| Mobile loaded hidden promo images | 6 | 0 |
| Desktop loaded hidden promo images | 12 | 0 |
| Script resource transfer | 181,595 B | 181,772 B (+177 B) |
| Mobile lab LCP, paragraph | 608 ms | 564 ms |
| Desktop lab LCP, heading | 404 ms | 388 ms |

Image bytes count each resource URL once. Earlier exploratory per-element sums
double-counted repeated artwork URLs; the corrected removed transfers are
49,438 B mobile and 247,488 B desktop. HTML body sizes exclude response headers;
browser resource transfer sizes include their resource response overhead.
The small LCP differences are within single-run variability. No real-user LCP
or INP improvement is established by these results. Local response sizes also
must not be represented as a production before/after comparison.

## Verification and acceptance limits

- Required production build passed with `NODE_OPTIONS=--use-system-ca`.
- Pipeline ESLint and six Meta Pixel tests passed. The temporary profiling
  harness was converted to ES modules after its initial CommonJS form failed
  lint; no lint policy was weakened.
- Before/after root HTML has exactly the same 162 product href occurrences and
  76 distinct product destinations. Parsing initial HTML without executing JS
  across the root and four existing category pages reaches all 149 catalog
  products. Those category links already appear in navigation; no clicks are
  required for a crawler to discover their destinations.
- Targeted browser checks passed for initial deferral, touch exclusion, artwork
  loading on hover, image mounting on focus, product href preservation, sorting
  and category navigation. Cart click still dispatches its Server Action; that
  write was intercepted/aborted locally, so this does not claim an end-to-end
  cart mutation test. The first category assertion raced React rendering; the
  corrected check awaits rendered cards and passes.
- T02 was verified Done. T04 is absent from all pages of the authorized ClickUp
  list, including closed tasks/subtasks; no completion status is assumed.
  This isolated image-loading change does not depend on its missing scope.
- No Search Console connector or configured CrUX API key was available. A public
  PageSpeed API request returned HTTP 429. This is unavailable access, not proof
  that the site has no field samples. The owner can supply a Search Console
  Core Web Vitals export or configure CrUX access for a recorded baseline.
- Field LCP/INP acceptance remains pending: publication and a suitable field
  comparison window are needed. No deployment or metrics collection was added.
- Owner visual acceptance remains pending, especially first-hover image arrival
  on a cold network. Decorative artwork can arrive after its text/transition;
  without JS, promo text remains but promotional artwork is omitted. Primary
  product photography and all commerce links remain available.

Compact results are in `t12-catalog-delivery-evidence.json`. Local raw HTML,
resource snapshots, profiling/interaction scripts and build logs are retained
under `tmp/t12/` (not committed). The harness uses a project-local Playwright
install and sets `TMPDIR` inside this project. No database changes, field claims,
publication or card-stage advance are part of this handoff.

Sources: [Google pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)
and [CrUX API access requirements](https://developer.chrome.com/docs/crux/api).
The installed Next.js Server/Client Components guide and Image `sizes` reference
were consulted before implementation.
