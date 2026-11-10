// Focused T06 contract checks. No backend writes or browser/visual checks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function load(file, overrides = {}) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, URL, Date, process,
    require(id) {
      if (id in overrides) return overrides[id];
      if (id.startsWith("@/") || id.startsWith(".")) {
        const base = id.startsWith("@/") ? `src/${id.slice(2)}` : path.join(path.dirname(file), id);
        return load(fs.existsSync(path.join(__dirname, "..", `${base}.ts`)) ? `${base}.ts` : `${base}.tsx`, overrides);
      }
      return require(id);
    },
  });
  return exports;
}

async function main() {
  const content = {
    CONTENT_PAGE_SLUGS: ["kontakty", "umovy-ta-konfidentsiinist"],
    contentSourceSlug: (slug) => slug === "umovy-ta-konfidentsiinist" ? "terms-and-privacy" : slug,
  };
  const calls = [];
  const overrides = {
    "@/lib/content-pages": content,
    "@/lib/graphql": {
      async fetchCachedGraphQL(query, variables) {
        calls.push(variables);
        if (variables.ids) {
          return { products: {
            nodes: variables.ids.map((databaseId) => ({ databaseId, modifiedGmt: "2026-09-01T18:04:14" })),
            pageInfo: { hasNextPage: false },
          } };
        }
        assert.ok(variables.slugs.includes("terms-and-privacy"));
        return { pages: {
          nodes: [{ slug: "terms-and-privacy", modifiedGmt: "2026-08-12T14:41:32" }],
          pageInfo: { hasNextPage: false },
        } };
      },
    },
  };
  const { SitemapModificationRepository, sourceLastModified } = load("src/lib/sitemap-modifications.ts", overrides);
  const repository = new SitemapModificationRepository();
  const ids = Array.from({ length: 205 }, (_, index) => index + 1);
  const first = await repository.read([...ids, 1]);
  assert.equal(first.products.size, 205);
  assert.equal(calls.filter((call) => call.ids).map((call) => call.ids.length).join(","), "100,100,5");
  const second = await repository.read(ids);
  assert.equal(JSON.stringify([...first.products]), JSON.stringify([...second.products]));
  for (const invalid of [null, "", "0000-00-00T00:00:00", "2026-02-30T12:00:00", "2026-09-01", "yesterday"]) {
    assert.equal(sourceLastModified(invalid), undefined);
  }
  assert.equal(sourceLastModified("2026-09-01T18:04:14"), "2026-09-01T18:04:14.000Z");
  const incomplete = load("src/lib/sitemap-modifications.ts", {
    ...overrides,
    "@/lib/graphql": { fetchCachedGraphQL: async () => ({ products: { nodes: [], pageInfo: { hasNextPage: true } } }) },
  });
  await assert.rejects(new incomplete.SitemapModificationRepository().read([1]), /Incomplete/);

  for (const multilingual of [false, true]) {
    const requestedLocales = [];
    const { SitemapDataProvider } = load("src/lib/sitemap-data.ts", {
      ...overrides,
      "@/lib/sitemap-modifications": { SitemapModificationRepository },
      "@/i18n/config": { ...load("src/i18n/config.ts"), isMultilingualEnabled: () => multilingual },
      "@/lib/catalog": { async getCatalog(locale) {
        requestedLocales.push(locale);
        const prefix = locale === "ru" ? "/ru" : "";
        return {
          products: [{ databaseId: 1, url: `${prefix}/tovar/example/?ignored=1#fragment`, imageUrl: "/media/example.jpg?size=300" }],
          categoryOptions: [{ value: "skin", url: `${prefix}/catalog/skin/`, depth: 0 }],
        };
      } },
    });
    const entries = await new SitemapDataProvider().entries();
    assert.equal(requestedLocales.join(","), multilingual ? "uk,ru" : "uk");
    for (const entry of entries) {
      const url = new URL(entry.url);
      assert.ok(url.pathname === "/" || !url.pathname.endsWith("/"));
      assert.equal(url.search + url.hash, "");
      if (!multilingual) {
        assert.ok(!url.pathname.startsWith("/ru"));
        assert.equal(entry.alternates, undefined);
      }
      for (const alternate of Object.values(entry.alternates?.languages ?? {})) {
        const pathname = new URL(alternate).pathname;
        assert.ok(pathname === "/" || !pathname.endsWith("/"));
      }
    }
    const product = entries.find((entry) => entry.url.endsWith("/tovar/example"));
    assert.equal(product.lastModified, "2026-09-01T18:04:14.000Z");
    assert.equal(product.images[0], "https://www.maruderm.com.ua/media/example.jpg?size=300");
    assert.equal(entries.find((entry) => entry.url.endsWith("/umovy-ta-konfidentsiinist")).lastModified, "2026-08-12T14:41:32.000Z");
    assert.equal(entries.find((entry) => entry.url.endsWith("/kontakty")).lastModified, undefined);
    assert.equal(entries.find((entry) => entry.url.endsWith("/catalog/skin")).lastModified, undefined);
    if (multilingual) {
      // Russian informational copy is authored locally, not in the Ukrainian WP page.
      assert.equal(entries.find((entry) => entry.url.endsWith("/ru/umovy-ta-konfidentsiinist")).lastModified, undefined);
    }
    const { SitemapXmlSerializer } = load("src/lib/sitemap-xml.ts");
    const xml = new SitemapXmlSerializer().serialize(entries);
    assert.ok(xml.includes("<lastmod>2026-09-01T18:04:14.000Z</lastmod>"));
    assert.ok(xml.includes("<image:loc>https://www.maruderm.com.ua/media/example.jpg?size=300</image:loc>"));
    assert.equal(xml.includes("xhtml:link rel=\"alternate\""), multilingual);
  }
  console.log("Sitemap contracts passed: canonical URLs, both locale modes, image preservation, source dates, batching and incomplete-source rejection.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
