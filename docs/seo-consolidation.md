# Consolidated SEO implementation

Integration branch: `codex/seo-consolidation`, based on `origin/master`
`62c4e94`. This handoff supersedes branch/publication status in the historical
per-task reports; those reports retain their original validation scope.

## Included work

- SEO/AI discovery audit and its evidence report.
- T01: typed WooCommerce active prices and currency for Product/Offer data.
- T02: preferred product/category paths, recognized alias redirects, canonical
  metadata and rejection of fabricated hierarchies before streaming.
- T03: tracking-only catalog queries remain indexable; functional filters and
  unknown query parameters remain excluded.
- T05: genuine missing-category 404s and localized recovery links. T02's
  stronger hierarchy validation is retained with the shared category lookup.
- T06: canonical sitemap URLs, source-backed modification dates, image entries,
  locale gating and explicit rejection of incomplete source pagination.
- T07: active-language LLM discovery documents and preferred directory URLs.
  Deliberately omit volatile prices/stock; live product pages are authoritative.
- T08: organization return-policy URL and bilingual product policy links.
- T09: historical bot-access findings and evidence; no hosting changes here.
- T10: factual seller page, footer identity, shared contact/address schema,
  and sitemap entry, using the owner-agreed public-offer source.

The 149 product guides and 40 category guides from merged PR #2 are already in
master and preserved. They are not duplicated in this PR's diff. Russian stays
disabled under the existing language flag. Temporary source exports, raw access
logs, saved stashes and unrelated workflow changes are excluded.

## Integration decisions

Product canonical routing uses resolved paths together with typed prices.
Category routing retains pre-stream existence/hierarchy validation and T03's
indexability rules while preserving the merged guide components. Store schema
combines T08's policy reference with T10's seller identity and shared address.
The new seller sitemap route retains T06's canonical/source-date behavior.
Routing fixtures now call the real shared category helper with backend I/O
blocked; the earlier fixture's missing helper was corrected.

## Publication prerequisite

**Publish the additive WordPress typed-price contract before this frontend.**
The prerequisite commit is `82328a75cf79135141d8cbb134224d7aca9c9c21`
in sibling repository `maruderm.dev`; it cannot be included in a Next.js-only
PR. Its production publication has not been verified in this consolidation.
Old GraphQL schemas reject the new fields. Roll back the frontend first if
needed; the additive backend remains compatible with the old frontend.

The production workflow runs on pushes to master (or manual dispatch), so
merging this PR can deploy. Keep it draft until the backend prerequisite and
owner acceptance are satisfied. This task only publishes the feature branch
and PR; no deployment or database synchronization is performed or required.

## Remaining external work

T04 discovery measurement is deferred until Search Console, Bing and Merchant
Center properties are configured. T08 still needs authoritative GTIN/MPN
mapping and Merchant Center ingestion/diagnostics verification; no identifiers,
reviews, numeric shipping promises or return deadlines were invented. T10
still lacks manufacturer-issued distributor evidence and confirmed social
ownership. The factual seller improvements do not establish those claims.
No search ranking, traffic, citation or rich-result uplift is asserted.

## Current validation (11 November 2026)

- `NODE_USE_SYSTEM_CA=1 npm run build` passed compilation, TypeScript and all
  36 static pages with the local backend configuration.
- `node scripts/check-entity-routing.cjs` passed Ukrainian/Russian routing
  fixtures after correcting the integration fixture; this does not enable RU.
- `node scripts/check-sitemap.cjs` passed both language modes, source dates,
  canonical URLs, images, batching and incomplete-source rejection.
- `node scripts/check-llm-discovery.cjs` passed language gating, fetch selection,
  directory URLs and omission of volatile commerce details.
- `git diff --check` passed. No browser/visual or production HTTP checks ran.
  The Python category HTTP check was not run; the initial guessed `.cjs`
  invocation failed before executing any category checks.

Owner visual acceptance and post-publication runtime checks remain pending.
Historical per-task test results are not fresh production verification.
