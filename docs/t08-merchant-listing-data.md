# T08: verified merchant listing data

10 November 2026. Card: https://app.clickup.com/t/1ampw4u5wz9.
Branch: `codex/t08-product-merchant-data`, based on updated `master` (`9e04c6e`).

## Implemented independently of missing data

The `OnlineStore` now includes `hasMerchantReturnPolicy` with only a
`merchantReturnLink` to the existing `/povernennya` page. The Russian schema
uses `/ru/povernennya`. This is Google's organization-level **Option B**, which
supports the policy link alone. This does not claim a fixed return window,
free returns, or a blanket prohibition. No Offer-level policy override is added.

The product delivery/returns accordion now links directly to both existing
policies with authored Ukrainian and Russian labels. The Ukrainian-only launch
flag is unchanged. Prices, checkout, catalog data, review handling and backend
contracts are unchanged.

## Inspected sources and findings

- Read-only WP-CLI on local WooCommerce and production
  `/home/citymody/maruderm.com.ua/wp` via the documented `citymody` SSH helper.
  Production `home` and `siteurl` both identify `https://wp.maruderm.com.ua`.
- Neither database has post-meta keys matching GTIN/EAN/UPC/MPN/barcode/
  global-unique-ID names. Sample local `get_global_unique_id()` values are empty.
  Production attribute taxonomies are hair need, skin problem, skin type and
  country of origin; no dedicated manufacturer-identifier taxonomy was found.
  Some SKUs resemble barcodes, but their format alone does not establish a
  manufacturer-assigned identifier. No SKU was promoted to GTIN or MPN, and no
  speculative empty identifier contract was added. These findings do **not**
  establish that manufacturers have never assigned identifiers to the products.
- Local and production have zero approved `review` comments. There is no real
  reviewed product to sample; no review/rating markup was fabricated or changed.
  Existing Product schema conditionally emits ratings and reviews from backend
  data. Review eligibility still needs a real reviewed product when one exists.
- Active production plugins contain no Google Listings/Shopping feed provider;
  no non-transient option names matching Google/merchant/GLA/WooSEA/CTX-feed
  configuration were found. Production MU-plugin files include EVA and Kasta
  feeds. Their local source reads numeric **regular** prices under their existing
  marketplace contracts; they are not established Google submissions and were
  not changed or regenerated. No external marketplace API was called.
- Ukrainian delivery and return pages were read from both local and production
  WordPress's existing headless-content interface, and compared with the
  authored Russian policy files. Handling is usually 1–2 working days; transit
  is approximately 1–3 working days, with stated exceptions. Delivery cost is
  determined at checkout or by the carrier. Return eligibility is conditional
  on the product/circumstances; the policy does not publish a universal number
  of return days or fee. Consequently no numeric `shippingDetails`, inferred
  deadline or `MerchantReturnNotPermitted` policy was introduced. The product's
  existing free-delivery threshold does not establish all carrier rates.

## Dependencies and remaining acceptance work

T01 and T02 were re-read from their verified Done cards. Their accepted code
is still separate from master: frontend `69f284e` (typed prices), WordPress
`82328a75`, and frontend `05f2bc2` (canonical routing; handoff `53d26d4`).
T08 does not duplicate or integrate those changes. The Product/Offer code on
the master base still has the documented HTML-price and requested-path issues;
this branch alone must not be presented as resolving merchant-data agreement.
Publication must coordinate T01 backend before frontend, and T02 canonical
routing. No push, merge or deployment occurred.

T04 is absent from the current authorized SEO Tasks list. The local progress
entry at `2026-11-10T17:07:29.881556+00:00` records the owner's deferral because
Search Console, Bing and Merchant Center services were not configured. Its
local branch contains no implementation beyond master. This is a dependency
limitation, not evidence of a current Google account's destination state.

To finish T08's full acceptance criteria:

1. Supply an authoritative manufacturer/packaging GTIN/MPN mapping matched to
   exact products and variants. Then expose only those verified identifiers
   through the WordPress and frontend contracts; preserve leading zeroes and
   validate lengths/check digits without treating that validation as provenance.
2. Configure or provide authorized access to the actual Merchant Center property
   and data source, or provide its product-data/diagnostics export. Compare the
   imported active amount, UAH currency, availability and final preferred landing
   URL against WooCommerce and the storefront after T01/T02 integration. Local
   sources cannot prove Google's imported values or the absence of an account.
3. If numeric shipping markup is wanted, confirm the supported rates, regions
   and delivery bounds against checkout and the visible policy first.
4. Owner visual acceptance remains pending. Keep T08 In progress while the
   identifier/provider dependencies remain unresolved; no automatic stage advance.

## Validation

- `NODE_OPTIONS=--use-system-ca npm run build`: passed, including TypeScript and
  all 35 static pages. No local browser/visual checks or additional test suite.
- Google's Rich Results Test in **code mode**, using the actual exported
  Ukrainian `shopSchemaForLocale("uk")`, detected three valid items: Local
  businesses, Organisation and Return policies. Result:
  https://search.google.com/test/rich-results/result?id=gTo1wvCj8hJpVCJNZDU7wQ
  This validates the new store policy code, not a deployed URL, a Product/Offer
  page, Merchant Center ingestion, or Google's eventual display of rich results.
- The unchanged T01 handoff already records one valid Product/Offer sale sample
  in Google code mode. T08 does not reuse that result as validation of this
  branch's old Product/Offer implementation. No production code/data writes,
  database sync, feed submission or test review occurred.

## Official guidance consulted

- [Google merchant listing markup](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing):
  shipping enhancements need supported costs and delivery details; missing
  recommended enhancements are not automatically eligibility failures.
- [Google return-policy markup, Option B](https://developers.google.com/search/docs/appearance/structured-data/return-policy):
  organization-level policy links are supported without inventing policy terms.
- [Google GTIN guidance](https://support.google.com/merchants/answer/6324461?hl=en):
  provide an identifier only when its correctness is established.

## Inspection lesson

Inventory branch-owned paths before reading them. T04 had neither the guessed
handoff filename nor a tracked progress file; its relevant record is in the
ignored project progress log. Initial SSH WP-CLI used default PHP 8.3, which
emitted the theme's PHP-version warning. Repeating the scoped reads with the
documented `/usr/local/php84/bin/php /usr/local/bin/wp` removed that mismatch.
No remote configuration was changed.
