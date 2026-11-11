# T07 LLM discovery language mode

Card: https://app.clickup.com/t/1ampw4u5wz8

Both LLM discovery documents now follow `isMultilingualEnabled()`. Ukrainian-only
mode omits the Russian homepage/catalog links, Russian-language availability
claim and Russian catalog sections. The expanded route does not fetch the Russian
catalog in this mode. Enabling the flag restores both primary Russian links and
the Russian directory from the Russian catalog's own preferred URLs; translated
entity slugs are not fabricated from Ukrainian paths. The existing flag is unchanged.

Directory URLs retain the preferred backend hierarchy, use the public production
origin and omit non-root trailing slashes, queries and fragments. This follows
the current Next.js canonical slash policy. The homepage `/` and origin-only
serialization identify the same URL.

Product entries retain names and category labels but omit copied prices and stock
labels. Live product pages remain authoritative for current price, stock,
ingredients and usage. Both documents preserve the cosmetic-care boundary and
prohibit inferred medical claims. No request/build timestamp is presented as a
source update date. Existing machine-document English prose is retained; no
storefront UI copy or commerce behavior changes.

## Validation, 10 November 2026

- `NODE_OPTIONS=--use-system-ca npm run build` passed.
- `node scripts/check-llm-discovery.cjs` passed both flag states using actual route
  and document modules with catalog I/O fixtures. It checks that disabled mode
  fetches only Ukrainian, enabled mode fetches both catalogs, Russian entries
  follow the flag, backend entity hierarchies survive URL normalization, volatile
  price/stock text is absent, and live-page authority/cosmetic guidance remains.
- Fixture route responses return HTTP 200 with UTF-8 plain-text content type.
- Owner visual acceptance remains pending. No browser or production checks ran.
  Discovery files are optional aids; no search/citation uplift is assumed.

T01 and T02 were read and verified Done remotely. Their approved implementations
remain on separate local branches and are not in the fetched `origin/master` used
as this branch's base. T07 removes its duplicated prices independently of T01's
typed-price contract and normalizes preferred backend URLs without integrating
T02's alias/404 enforcement. Integrating T01 later requires review of the shared
LLM discovery file: retain T07's omission of price text. WordPress must precede
Next.js when publishing T01. No push, merge, deployment or database sync ran.
