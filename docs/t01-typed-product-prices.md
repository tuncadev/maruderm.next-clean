# T01: typed product prices

The sampled peeling powder (SKU 8682397031410, local product 6062) has an
active price of 630.00 UAH and regular price of 685.00 UAH. Its HTML renders
the sale amount first in `ins`, then the regular amount in `del`. The previous
parser concatenated `630,00` and `685,00` into `630.00685`; `toFixed(2)` emitted
630.01. Catalog prices were not changed.

Product detail and catalog GraphQL contracts now expose `price`,
`regularPrice` and `currency`. The WordPress helper uses WooCommerce's active
price, shop tax display mode and display precision. Empty and unavailable
prices remain null, including when unavailable products retain stored prices.
Zero is a valid amount. Existing visible HTML remains supplied by WooCommerce.
Product JSON-LD and the expanded catalog guide consume the typed active amount.

Kasta and EVA feeds already read numeric regular prices under explicit
marketplace contracts. They do not use the faulty HTML parser and retain their
regular-price policy.

## Validation on 10 November 2026

- `NODE_OPTIONS=--use-system-ca npm run build`: passed. The first ordinary build
  compiled and type-checked but could not trust the local backend certificate;
  the documented system CA setting resolved that failure.
- PHP syntax checks passed for all three changed MU-plugin files.
- `wp eval-file scripts/test-headless-pricing.php` in `maruderm.dev`: passed six
  unsaved WooCommerce fixtures (regular, sale, four-digit sale, unavailable with
  retained prices, absent, zero). No product was saved. Product GraphQL and
  catalog mapping agreed for the sampled product in Ukrainian and Russian.
- Local built-page HTTP checks confirmed visible 630.00, Offer 630.00 UAH and
  catalog-guide 630.00 UAH. Unavailable and absent-price pages omitted offers.
- Google's Rich Results Test in **code mode**, using the locally rendered
  sample Product schema, detected a valid product snippet and merchant listing:
  https://search.google.com/test/rich-results/result?id=KgEiwxpk5S92y2P2lvr1Fg
  Merchant warnings: optional category value, shippingDetails and
  hasMerchantReturnPolicy. These are outside the price correction.

The local published catalog has no regular-price or four-digit-price item;
those cases were covered with unsaved fixtures. Rich Results validation covered
the sampled sale schema, not every product or a deployed URL. Owner visual
acceptance and post-publication URL checks remain pending. No application code
was published, database synchronized or catalog data edited.

## Publication dependency

Both repositories use `codex/t01-typed-product-prices`. Publish the WordPress
contract first, then the Next.js consumer. Querying the new fields against the
old backend schema fails. If rolling back, restore the frontend first; the
additive backend fields remain compatible with the old frontend.

The unrelated WordPress branding file remains in the named stash
`codex/crm-order-webhooks: preserve branding before T01 prices`
(`fc7b5bb04a43954f5a8078106056521058d27db3`) on its original branch context.

## Workflow lesson

Task branches start from updated master. Audit evidence (`df3d739`) and the
card helper (`codex/project-card-commands`) currently live on separate local
branches. Inspect their Git trees and read the explicitly identified objects;
do not assume those files remain in the working tree after switching branches.
