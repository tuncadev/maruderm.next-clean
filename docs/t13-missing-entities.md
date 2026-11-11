# T13 — Missing entity HTTP responses

11 November 2026. Local fix; publication remains separate.

## Cause and fix

The production Node log for release `0fa43cc56ee12fe31c82db8ca85febea30dd2103`
reported `Failed to proxy https://localhost:3000/_not-found` and
`ECONNREFUSED 127.0.0.1:3000`. The managed process listens on
`127.1.10.52:3000`. NextURL normalizes IPv4 loopback addresses to `localhost`.
The rewritten origin then differs from the server's original request origin,
so Next treats the intended internal rewrite as an external network request.
This failed before the shared recovery page could render.

Enable Next's documented `skipProxyUrlNormalize` option. It preserves the
original request URL and prevents rewrite destination normalization in the
Proxy adapter. The same-origin rewrite remains internal. Entity validation,
404 status, noindex header, recovery components and locale flag are unchanged.
There is no new route, backend mutation or fallback for real backend failures.

## Reproduction and validation

Before the change, the existing production build bound to `127.1.10.52:3133`
returned 500 for `/catalog/seo-check-missing-category` and logged the same
connection refusal to `127.0.0.1:3133`.

Build with `NODE_OPTIONS=--use-system-ca npm run build`, then start with:

```sh
NODE_OPTIONS=--use-system-ca npm run start -- --hostname 127.1.10.52 --port 3133
python3 -B scripts/check-missing-entities.py
```

The production build passed, including TypeScript. All 46 targeted HTTP cases
passed on the hosting-style binding; the fixed runtime log had no proxy or
connection errors.

The checks use GET without redirect following and bypass local HTTP proxies.
They cover the three exact production reproductions, fabricated product and
category hierarchies with real leaves, malformed encoding, trailing slashes,
queries, forwarded HTTPS, and RSC requests. Missing pages must return initial
404 with noindex, Ukrainian recovery content and no entity schema or connection
error details. Valid preferred URLs must return 200; recognized short aliases
and slash URLs must return 308 and preserve repeated query parameters. Russian
URLs continue to redirect under the existing Ukrainian-only launch flag.
Russian recovery copy remains unchanged; Russian storefront activation is not
part of this fix.

HTTP evidence is saved in `tmp/t13-missing-entities/http-checks.json`.
Visual acceptance belongs to the owner. After separately authorized publication,
repeat the three exact production GETs from the card and the valid/alias/slash
controls; no post-publication success is claimed by local validation.

## Harness lessons

Successful RSC responses include an unused not-found boundary in their serialized
router tree. Check rendered HTML markers separately rather than rejecting all
recovery class names anywhere in a valid response. Next 16 also requires the
`_rsc` cache key: a synthetic RSC header alone can produce a 307 cache-key redirect.
Use `_rsc=` for requests without additional router headers and preserve that
internal query key when checking redirects.
