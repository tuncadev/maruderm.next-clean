# Maruderm Multilingual Storefront Roadmap

Status: architecture proposal for discussion
Prepared: 2026-09-01
Current storefront language: Ukrainian (`uk-UA`)

## 1. Objective

Turn the current Ukrainian headless WooCommerce storefront into a maintainable multilingual store without disrupting existing Ukrainian URLs, rankings, checkout behavior, inventory synchronization, analytics, or deployment safety.

The target system should provide:

- language-specific storefront URLs and navigation;
- translated products, categories, attributes, pages, menus, promotional content, forms, emails, and interface text;
- one consistent language throughout catalog, cart, checkout, account, and transactional flows;
- correct canonical and `hreflang` metadata;
- editor-friendly translation management in WordPress;
- language-aware GraphQL, REST, Redis, Next Data Cache, search, and analytics;
- safe incremental launch and rollback.

This roadmap intentionally does not assume which secondary languages will launch first. The architecture should support a configured locale list such as `uk`, `en`, and another approved language without hardcoding business decisions into components.

## 2. Current-state audit

### Content and application scope

- 149 published WooCommerce products.
- 41 `product_cat` terms.
- 22 published WordPress pages.
- 12 custom MU-plugin areas exposing REST or GraphQL behavior.
- 71 Next TypeScript/TSX files containing Cyrillic storefront text.
- Approximately 2,096 Cyrillic string occurrences in `src/`; this is an inventory signal, not the final translation-key count.
- Product/catalog data is primarily fetched through custom GraphQL fields.
- Checkout, account, authentication, wishlist, search, analytics, Nova Poshta, subscription, and payment flows use custom endpoints or server actions.
- No multilingual WordPress plugin is currently installed.

### Architectural constraints

- The Ukrainian site is already indexed at unprefixed URLs such as `/catalog/...` and `/tovar/...`.
- Product and category slugs currently form customer-facing URLs.
- Next caches GraphQL responses and route output; locale must become part of every applicable cache identity.
- `CatalogRepository` includes custom query behavior, including low-level SQL. Multilingual plugins generally apply language filters through WordPress/WooCommerce APIs, not arbitrary SQL.
- Several content pages are currently obtained by fetching and parsing rendered WordPress HTML rather than querying structured localized content.
- Metadata, schema, sitemap, Open Graph locale, default descriptions, Ukrainian postal data, and legal labels are currently language-specific.
- Headless authenticated sessions currently contain WordPress credentials and customer profile data but not an explicit locale.
- Orders, emails, analytics sessions, consent, wishlist, and carts need a defined language-switching policy.

## 3. Approved implementation decisions

1. Launch languages are Ukrainian (`uk-UA`) and Russian (`ru-UA`); English is not part of the initial launch.
2. Existing Ukrainian URLs remain unprefixed. Russian URLs use `/ru`.
3. Use free Polylang as the editorial translation-relationship layer plus a project-owned headless WooCommerce bridge.
4. Existing Russian product translations under `maruderm.dev/products/` are the initial import source. No mandatory human-review gate is required; editors may improve translations later.
5. Product, category, and page entity slugs are translated. Stable Next route bases such as `/tovar` and `/catalog` remain unchanged initially.
6. Translate the full catalog, beginning with product names and descriptions, then interface components and remaining content.
7. Missing Russian content falls back to Ukrainian and remains visible.
8. UAH remains the only launch currency. Locale and currency contracts should remain separate so multi-currency can be added later.
9. The switcher hides the current language. In Ukrainian it displays the word `Язык`; in Russian it displays a circular Ukrainian flag.
10. On the first undecided visit, Russian browser preference selects Russian, Ukrainian selects Ukrainian, and every other language—including English—selects Ukrainian. An explicit user selection must override browser detection.

Still to determine during implementation:

- whether search should support cross-language aliases/transliteration in addition to localized text;
- which Russian flag presentation, if any, accompanies the Ukrainian-state-compliant language label;
- editorial ownership for later corrections to legal and product-claim text.

## 4. Architecture options

### Option A — WPML + WooCommerce Multilingual + WPML GraphQL

Use WordPress translation entities for CMS/catalog content and typed Next dictionaries for application UI.

Advantages:

- strongest packaged WooCommerce translation workflow;
- linked translated products, categories, attributes, media, menus, pages, and strings;
- official WooCommerce multilingual tooling and established editor UI;
- current WPML GraphQL supports language filtering, language discovery, translated URIs, menus, ACF options, and WooGraphQL fixes;
- suitable for future currency expansion if that becomes a requirement.

Risks and costs:

- commercial licenses and a larger WordPress runtime footprint;
- custom MU-plugin resolvers must explicitly establish language context;
- current custom SQL must be removed or made language-aware;
- WPML/WPGraphQL/WooGraphQL compatibility must pass a local proof of concept using the exact installed versions before purchase/production rollout;
- translated products are separate linked WordPress entities, so ID/SKU/stock/CRM assumptions must be audited.

### Option B — Polylang Pro + Polylang for WooCommerce + WPGraphQL Polylang

Use Polylang-linked WordPress content with the same Next dictionary approach.

Advantages:

- relatively lightweight editorial model;
- flexible translated slugs and content relationships;
- a WPGraphQL Polylang extension exists;
- generally less workflow complexity for content-focused sites.

Risks and costs:

- WooCommerce and headless GraphQL compatibility relies on a combination of commercial and community components;
- the exact product/variation/attribute/stock behavior needs a deeper proof of concept;
- more custom integration work may be required for menus, custom GraphQL resolvers, ACF/options, and product relationships;
- support ownership is split across multiple projects.

### Option C — Custom translation tables/fields

Keep one WooCommerce entity per product and store localized values in custom fields or translation tables.

Advantages:

- maximum control over one-SKU/one-product identity;
- no commercial plugin dependency;
- custom API contracts can return exactly the shape Next needs.

Risks and costs:

- Maruderm becomes responsible for translation relationships, editor UI, slug uniqueness, term hierarchy, fallback rules, revisions, imports, SEO, sitemaps, media, duplication, and compatibility forever;
- significantly higher engineering and QA cost;
- easy to create mixed-language or incomplete commerce records;
- weaker standard WordPress translation ergonomics.

### Option D — Frontend-only dictionaries or automatic translation proxy

Translate Next UI and/or rewrite rendered pages without multilingual WooCommerce entities.

Why it is not recommended:

- product/category/legal content remains single-language at the source;
- localized SEO, slugs, catalog relationships, search, emails, and editor ownership become unreliable;
- runtime translation can produce inconsistent product claims and checkout/legal wording;
- it does not solve WordPress transactional or editorial localization.

## 5. Approved direction

Use a hybrid architecture:

1. Free Polylang manages language registration and translation relationships.
2. A project-owned headless bridge keeps Ukrainian WooCommerce products canonical for SKU, price, stock, tax, dimensions, variations, cart, orders, and KeyCRM while Russian linked products provide translated presentation fields.
3. Next owns a small, typed, server-loaded dictionary system for application UI strings.
4. Preserve Ukrainian public URLs without a prefix and use `/ru` for Russian.
5. Use Next 16 `proxy.ts` for locale negotiation when the feature is activated; do not introduce deprecated `middleware.ts`.
6. Persist explicit language selection. Apply browser detection only when no explicit preference exists.
7. Launch language-only in UAH. Keep currency selection architecturally separate for future work.

Why this is the leading option:

- it protects every existing Ukrainian URL;
- it gives editors standard WordPress translation relationships without a commercial license;
- it keeps UI translations version-controlled and reviewable with the frontend;
- it preserves one canonical commerce identity per product and SKU;
- it avoids relying on community GraphQL behavior for critical inventory and order operations.

The bridge must prevent translated presentation records from becoming independent inventory or CRM identities. Cart and order operations always use the canonical Ukrainian WooCommerce product ID.

Official references considered:

- [Next.js 16 internationalization guide](https://nextjs.org/docs/app/guides/internationalization)
- [WPML GraphQL documentation](https://wpml.org/documentation/related-projects/wpml-graphql/)
- [WPML WooCommerce multilingual integration guidance](https://wpml.org/documentation/support/making-woocommerce-themes-multilingual-and-multi-currency-ready/)
- [WPGraphQL Polylang extension listing](https://www.wpgraphql.com/extenstion-plugins/wpgraphql-polylang)

## 6. Proposed public URL model

Recommended:

| Content | Ukrainian | Secondary language example |
|---|---|---|
| Homepage | `/` | `/ru` |
| Catalog | `/catalog` | `/ru/catalog` |
| Category | `/catalog/<uk-slug>` | `/ru/catalog/<ru-slug>` |
| Product | `/tovar/<uk-path>` | `/ru/tovar/<ru-path>` |
| Content page | `/dostavka-i-oplata` | `/ru/dostavka-i-oplata/<ru-slug>` or the final approved stable page pattern |
| Account/cart/checkout | `/account`, `/cart`, `/checkout` | `/ru/account`, `/ru/cart`, `/ru/checkout` |

The English product base must be explicitly chosen. Translating route bases (`tovar` → `product`) improves language clarity but adds route mapping and switching complexity. Keeping stable technical bases reduces implementation risk. The roadmap recommends translating content slugs while discussing route-base translation separately.

Alternative—prefix all languages (`/uk/...`, `/ru/...`)—is structurally uniform but would require redirects for every existing indexed Ukrainian URL. It offers little immediate value compared with the SEO and migration cost.

## 7. Locale foundation in Next.js

### Routing

- Introduce a central locale configuration with locale code, WordPress code, HTML language, Open Graph locale, native label, direction, and default flag.
- Move localized pages under `src/app/[locale]/...`.
- Add `src/proxy.ts` that:
  - excludes `/api`, `/_next`, `/media`, static assets, robots, sitemap endpoints as appropriate;
  - leaves explicit secondary-language paths intact;
  - internally rewrites unprefixed storefront paths to the default `uk` route;
  - optionally redirects a first visit to a preferred language only after the detection policy is approved;
  - never overrides an explicit locale cookie or selected URL.
- Add locale-aware helpers for links, redirects, server actions, route bases, and switching equivalent entities.
- Validate that the existing root `[slug]` content route cannot swallow a locale code.

### Dictionaries

- Create typed dictionaries such as `src/i18n/dictionaries/uk.ts` and `ru.ts`.
- Organize keys by domain: common, header, catalog, product, cart, checkout, account, consent, authentication, wishlist, notifications, analytics-facing labels, errors.
- Load server dictionaries dynamically so unused languages do not inflate client bundles.
- Pass only the required dictionary slice into Client Components.
- Prohibit new raw storefront strings with an ESLint rule or CI extraction check after migration.
- Keep technical values stable; translate labels, not event types, payment IDs, checkout-step IDs, or API keys.

### Formatting

- Add locale-aware number, currency, date/time, plural, and list formatters using `Intl`.
- Preserve UAH as the only currency in the first release unless multi-currency is separately approved.
- Localize address labels while retaining Ukrainian shipping constraints and Nova Poshta data values.

## 8. WordPress and WooCommerce foundation

### Local foundation stack

Test locally on a backup clone:

- free Polylang;
- a project-owned headless translation bridge;
- existing WPGraphQL/WooGraphQL with explicit locale-aware custom fields;
- existing ACF/options data exposed through the bridge where required.

Do not install directly in production before the proof-of-concept gates pass.

### Translation configuration

Define behavior for:

- products and variations;
- categories, tags, and every product attribute taxonomy;
- product short/long descriptions;
- ingredients, usage, benefits, specifications, origin, badges, and promotion fields;
- homepage, header, footer, popups, legal pages, and reusable settings;
- image alt text and optionally language-specific campaign media;
- coupons, notices, stock states, shipping/payment labels, and WooCommerce emails.

### Product identity and synchronization

- Document canonical product ID versus translated post IDs.
- Verify SKU uniqueness and shared stock behavior.
- Ensure KeyCRM receives one commercial product/order identity, not duplicate translated catalog records.
- Decide whether product-view counters aggregate across translations or display per-language totals. Recommended: aggregate by canonical product translation group.
- Ensure wishlists, carts, order items, and recent products survive language switching by mapping translated products to the same canonical commercial identity.
- Store checkout/order locale explicitly so confirmation pages and transactional emails use the checkout language.

## 9. API and data-contract migration

Every custom endpoint/resolver must receive an explicit locale or derive it from authenticated/request context. Never depend on mutable global language state leaking between requests.

### GraphQL

- Add locale variables to catalog, product, header, footer, homepage, search, and content queries.
- Include locale in the GraphQL body and therefore in the existing body-digest cache key.
- Return language metadata and translation equivalents needed by the language switcher.
- Return canonical commercial IDs separately from translated WordPress IDs.
- Ensure URLs returned by WordPress are normalized into the intended Next public locale structure.
- Test missing translations and draft translations explicitly.

### Custom WordPress repositories

- Audit and refactor low-level SQL that bypasses multilingual filters, especially catalog product queries.
- Prefer WooCommerce CRUD, `WP_Query`, taxonomy APIs, or explicit Polylang language constraints.
- Remove hardcoded Ukrainian slugs from navigation tone/configuration maps; map presentation by stable term metadata or canonical translation-group identity.
- Replace the rendered-HTML content-page parser with a structured localized GraphQL/REST contract.
- Make header/footer/homepage option data explicitly language-aware.

### REST and server actions

Audit:

- authentication/register/login/logout;
- customer profile/dashboard/orders;
- cart and checkout;
- Nova Poshta;
- payment and checkout success;
- wishlist and stock notifications;
- search;
- subscription;
- private analytics.

Each flow needs a locale input or trusted locale context and localized errors. Do not use translated display strings as control values.

## 10. Content migration plan

### Inventory

Build an export that lists, per language and entity:

- canonical ID and translation-group ID;
- current and translated title/slug/status;
- all text fields and taxonomies;
- SEO title/description;
- image alt text;
- missing/blocked/approved state;
- translator and reviewer.

### Translation order

1. Global navigation, consent, authentication, cart, checkout, and account UI.
2. Taxonomy names/slugs/descriptions and attribute terms.
3. Top-selling products and their specifications.
4. Delivery, payment, returns, privacy, terms, public offer, contacts, and FAQ.
5. Homepage, promotional content, popups, and email templates.
6. Remaining products and long-tail content.
7. Image alt text and optional localized campaign media.

### Quality rules

- No automatic publication of machine-translated product claims or legal text.
- Maintain a glossary for ingredient names, benefits, usage instructions, skin/hair terminology, units, and prohibited claims.
- Preserve structured data such as SKUs, INCI ingredients, quantities, prices, country of manufacture, and identifiers unless a field is explicitly translatable.
- Require reviewer approval before a translated entity becomes indexable.
- Define fallback policy by field. Recommended: untranslated secondary-language commerce pages remain unpublished/noindex rather than silently showing mixed Ukrainian content.

## 11. Language switcher behavior

- Place a compact switcher in desktop header, mobile menu, and optionally footer.
- Switch to the equivalent translated product/category/page when it exists.
- If no equivalent exists, go to the target-language catalog or homepage and explain that the translation is unavailable; do not construct a guessed slug.
- Persist explicit choice in a first-party locale cookie.
- Preserve safe query parameters such as catalog filters/search only when values are locale-independent or mapped.
- Never preserve checkout tokens, authentication callbacks, or arbitrary tracking parameters without review.
- Announce language changes accessibly and ensure keyboard/screen-reader support.

## 12. SEO requirements

- Generate one canonical URL per localized page.
- Emit reciprocal `hreflang` links for all published equivalents plus `x-default`.
- Set localized `<html lang>`, Open Graph locale/alternate locales, titles, descriptions, image alt text, breadcrumb names, and structured-data `inLanguage`.
- Produce locale-aware sitemap entries with alternates; exclude incomplete/draft translations.
- Keep existing Ukrainian canonicals unchanged under the recommended URL model.
- Add permanent redirects whenever an existing slug is corrected during translation work.
- Prevent locale parameters, internal rewrite paths, filtered catalog URLs, and duplicate WordPress origins from becoming indexable.
- Localize `OnlineStore`, `WebSite`, Product, Breadcrumb, FAQ, and legal structured data while keeping shared IDs stable.
- Verify Google Search Console properties and sitemap submission strategy before launch.

## 13. Cache and performance requirements

- Include locale in every Next cache key, route cache, request memoization boundary, and tag.
- Include locale in WordPress/Redis object-cache keys used by custom resolvers.
- Purge only affected locale/entity tags after translation updates where practical.
- Prevent a fallback-language response from being cached under another locale.
- Make search-index/cache entries language-specific.
- Keep image files shared when identical; do not duplicate media merely because text is translated.
- Preload only the active locale’s fonts/dictionaries.
- Performance budgets should remain at or better than current production baselines for LCP, CLS, INP, TTFB, JS, and image bytes.

## 14. Commerce behavior

### Cart and wishlist

- Decide whether language switching preserves the same cart. Recommended: yes.
- Resolve translated product presentation from canonical line-item identity.
- Preserve quantities, variations, prices, coupons, and stock state.
- Translate notices and validation errors without changing underlying codes.

### Checkout

- Persist checkout locale in session and order metadata.
- Localize field labels, validation, shipping/payment copy, consent, confirmation, and bank-transfer instructions.
- Verify Nova Poshta city/warehouse names; source data may remain Ukrainian while interface guidance is translated.
- Ensure payment redirects return to the correct localized success URL.

### Account and email

- Store customer preferred language only after explicit selection.
- Localize account navigation, orders, notifications, password flows, and stock alerts.
- Send order, account, stock, and subscription emails in the event/order locale.
- Provide a deterministic fallback to Ukrainian if a transactional template is missing.

## 15. Search, filters, and navigation

- Index/query localized product names, descriptions, categories, attributes, and approved aliases.
- Keep numeric filters, price, stock, and IDs language-neutral.
- Translate filter labels and option labels while retaining stable internal values.
- Build category hierarchy independently per language through linked terms.
- Make menu promotional copy, imagery, and URLs language-aware.
- Decide whether Ukrainian/transliterated queries should find secondary-language content and vice versa.
- Add zero-result and typo behavior per language.

## 16. Analytics and consent

- Add locale to analytics events as a small approved enum, not free text.
- Report page/product/category performance by locale and combined canonical entity.
- Keep anonymous journey privacy rules, IP/role exclusions, retention, and consent behavior unchanged.
- Track language-switch events without storing user identity.
- Distinguish locale-related 404s, fallback views, and missing-translation exits.
- Localize consent UI while keeping the same consent categories and cookie semantics across languages.

## 17. Delivery phases and gates

### Phase 0 — Decisions and baseline

Deliverables:

- approved language/locale matrix;
- URL, slug, fallback, currency, and detection decisions;
- translation owner/glossary/review policy;
- production SEO/performance/commerce baseline;
- verified backup and rollback plan.

Exit gate: all ten decisions in Section 3 are signed off.

### Phase 1 — WordPress bridge proof of concept

Use a local clone and translate:

- one simple product;
- one variable product if applicable;
- parent and child categories;
- one attribute taxonomy;
- one content/legal page;
- header/menu/footer/homepage settings;
- one cart/checkout/order flow.

Test free Polylang and the canonical-commerce bridge against the exact custom GraphQL/WooGraphQL/MU-plugin stack.

Exit gate: linked entities, stock/SKU, URLs, GraphQL, REST, Redis, checkout, order language, email, and editor workflow all pass without mixed-language output.

### Phase 2 — Locale platform in Next

- locale config and typed dictionaries;
- `proxy.ts` and `[locale]` routing;
- locale-aware link/redirect/cache/format helpers;
- default-locale rewrite with unchanged Ukrainian public URLs;
- language switcher shell;
- localized metadata/schema/sitemap foundation.

Exit gate: every existing Ukrainian route is regression-equivalent and secondary-language shell routes work with no content duplication.

### Phase 3 — API and WordPress refactor

- language-aware custom GraphQL fields and REST endpoints;
- remove language-bypassing SQL;
- structured content page API;
- stable canonical product/term IDs and translation mappings;
- locale-aware invalidation and Redis keys.

Exit gate: automated contract tests prove no cross-language cache leakage and every entity resolves only in its requested locale.

### Phase 4 — UI extraction

- extract all user-facing Next strings into typed dictionaries;
- localize client validation and server errors;
- add locale formatting and translation-key CI checks;
- localize consent, auth, search, catalog, product, cart, checkout, account, wishlist, analysis, and notifications.

Exit gate: no unapproved raw storefront text remains and both locales pass visual/accessibility smoke tests.

### Phase 5 — Content translation

- translate taxonomy foundation;
- import translated names and descriptions for the full product catalog in recoverable validated batches;
- translate legal/commerce pages;
- translate promotional/editorial content;
- import/review remaining products;
- populate localized SEO and alt text.

Exit gate: launch inventory has 100% required fields approved, with no mixed-language fallbacks.

### Phase 6 — End-to-end QA

Test desktop/mobile and anonymous/logged-in flows for every locale:

- homepage, menus, search, catalog, filters, sorting;
- product URL/gallery/specifications/view counter;
- cart, coupons, wishlist, checkout, payment return, order creation;
- account, orders, emails, stock notifications, subscription;
- consent, analytics exclusion, language switching;
- canonical, `hreflang`, sitemap, JSON-LD, robots, redirects, 404s;
- Redis/cache separation and invalidation;
- performance and accessibility.

Exit gate: zero critical/high defects, complete SEO matrix, clean synthetic data, and rollback rehearsal passed.

### Phase 7 — Controlled launch

1. Deploy code with secondary locales disabled/noindex.
2. Synchronize and verify production translation data.
3. Warm critical localized routes and images.
4. Enable secondary locale for an internal allowlist or temporary noindex review.
5. Run production smoke, order, email, SEO, and analytics tests.
6. Remove noindex and expose the language switcher.
7. Submit updated sitemap and monitor for 404s, mixed-language output, conversion changes, and crawl anomalies.

Exit gate: stable observation window and approved production metrics.

### Phase 8 — Post-launch operations

- translation completeness dashboard;
- stale-source detection when Ukrainian content changes;
- editor workflow documentation;
- monthly broken-alternate/404/SEO checks;
- per-locale conversion and search-quality review;
- plugin/version compatibility checks before WordPress upgrades.

## 18. Testing strategy

### Automated

- locale route and proxy matcher tests;
- dictionary completeness/type tests;
- GraphQL/REST locale contract tests;
- cache isolation tests (`uk` response can never satisfy `en`);
- translation-equivalent URL mapping tests;
- canonical/`hreflang`/sitemap/JSON-LD assertions;
- cart/wishlist canonical identity tests;
- checkout/order locale and email-template tests;
- search/filter locale tests;
- untranslated-content and raw-string scans.

### Manual

- editorial translation workflow;
- mobile/desktop language switcher;
- localized product claims and legal review;
- payment/shipping third-party screens;
- browser language detection and explicit-choice persistence;
- screen reader and keyboard behavior;
- real-device checkout in each locale.

## 19. Rollout and rollback

### Recovery prerequisites

- full database, uploads, WordPress code, and Next release backup before plugin installation and production content migration;
- export of translation relationships and multilingual plugin settings;
- atomic Next releases retained as today;
- clean fast-forward WordPress deployment retained as today;
- written procedure for disabling secondary locale exposure without deleting translations.

### Preferred rollback levels

1. Hide language switcher and noindex/disable secondary locale while keeping translated data.
2. Roll back the Next release if routing/rendering is defective.
3. Revert the WordPress code commit if API integration is defective.
4. Restore database only for proven translation-data corruption; do not use database rollback for ordinary frontend defects.

Never delete translated entities as the first response to a launch issue.

## 20. Effort bands

These are relative planning bands, not calendar promises.

| Workstream | Relative effort | Main uncertainty |
|---|---:|---|
| Architecture proof of concept | Medium | free Polylang with custom canonical-commerce resolvers |
| Next locale routing/platform | Medium–High | preserving unprefixed Ukrainian routes cleanly |
| UI string extraction | High | 71 files and client/server boundaries |
| WordPress/API refactor | High | custom SQL, custom endpoints, linked IDs |
| Product/content translation | Very High | 149 products, review quality, SEO fields |
| Commerce/email QA | High | order locale, payment returns, CRM identity |
| SEO migration and validation | Medium–High | alternates, translated slugs, sitemap coverage |
| Launch/monitoring | Medium | cache warming and production edge cases |

The full-catalog import will be automated from the existing Russian dataset, with validation reports and rollback snapshots. Editorial corrections can happen after import without blocking the implementation phase.

## 21. Recommended first implementation slice

Build the platform foundation first, then migrate the full catalog in validated batches:

- Ukrainian plus Russian;
- unprefixed Ukrainian and prefixed secondary routes;
- a dry-run audit of all source translations followed by complete product name/description migration in recoverable batches;
- header/footer/language switcher;
- catalog, product, cart, checkout, success, and one transactional email;
- full SEO alternates and sitemap entries;
- Redis/Next cache isolation;
- analytics locale and exclusions;
- one synthetic order verified through WooCommerce and KeyCRM mapping.

This slice should be production-shaped but remain local/staging-only until its acceptance matrix passes.

## 22. Remaining discussion checklist

Please decide or narrow these first:

1. Should localized search also match cross-language aliases and transliteration?
2. Confirm the final Russian content-page URL pattern after the product/category route implementation is proven.
3. Who will own later corrections to legal pages, product claims, and transactional emails?
4. When multi-currency is introduced, should currency follow delivery country, explicit selection, or language only as an initial suggestion?

Multilingual functionality remains local and disabled by default until each implementation phase passes its gate and production activation is explicitly approved.
