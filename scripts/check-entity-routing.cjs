// Localized routing fixtures without enabling Russian on the storefront.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const cache = new Map();
const mocks = {
  "server-only": {},
  "@/lib/graphql": {
    fetchCachedGraphQL() { throw new Error("Unexpected backend access in routing fixtures"); },
  },
  "next/navigation": {
    notFound() { throw new Error("404"); },
    permanentRedirect(url) { throw new Error(`308 ${url}`); },
  },
  "@/lib/product": {
    async getProduct(slug, locale) {
      if (!["piling", "pudra"].includes(slug)) return null;
      return { url: locale === "ru" ? "/ru/tovar/pudra/" : "/tovar/oblychchya/piling/" };
    },
  },
  "@/lib/catalog": {
    findCatalogCategory(catalog, slug) {
      return load("@/lib/catalog", root, true).findCatalogCategory(catalog, slug);
    },
    async getCatalog(locale) {
      return { categoryOptions: [{
        value: locale === "ru" ? "krem" : "kremy",
        canonicalValue: "kremy",
        url: locale === "ru" ? "/ru/catalog/krem/" : "/catalog/oblychchya/kremy/",
      }] };
    },
  },
};
function load(id, from = root, realModule = false) {
  if (!realModule && Object.hasOwn(mocks, id)) return mocks[id];
  const file = id.startsWith("@/") ? path.join(root, "src", id.slice(2)) + ".ts" : path.resolve(from, id) + ".ts";
  if (cache.has(file)) return cache.get(file);
  const fixtureModule = { exports: {} };
  cache.set(file, fixtureModule.exports);
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function("require", "module", "exports", js)((name) => load(name, path.dirname(file)), fixtureModule, fixtureModule.exports);
  return fixtureModule.exports;
}
async function main() {
  const { normalizeEntityUrl, matchesEntityPath } = load("@/lib/entity-paths");
  assert.equal(normalizeEntityUrl("https://maruderm.dev/catalog/oblychchya/kremy/"), "/catalog/oblychchya/kremy");
  assert.equal(normalizeEntityUrl("/ru/tovar/pudra/?a=1#details"), "/ru/tovar/pudra?a=1#details");
  assert.equal(normalizeEntityUrl("https://external.example/catalog/krem/"), "https://external.example/catalog/krem/");
  assert.equal(normalizeEntityUrl("/media/uploads/image.webp"), "/media/uploads/image.webp");
  assert.equal(matchesEntityPath("/tovar/%D1%82%D0%B5%D1%81%D1%82", "/tovar/тест"), true);
  const { resolveProductRoute: product, resolveCategoryRoute: category } = load("@/lib/entity-routing");
  assert.equal((await product(["pudra"], "ru", {})).path, "/ru/tovar/pudra");
  assert.equal((await product(["oblychchya", "piling"], "uk", {})).path, "/tovar/oblychchya/piling");
  assert.equal((await category(["krem"], "ru", {})).path, "/ru/catalog/krem");
  await assert.rejects(product(["piling"], "ru", { tag: ["a", "b"] }), { message: "308 /ru/tovar/pudra?tag=a&tag=b" });
  await assert.rejects(category(["kremy"], "ru", {}), { message: "308 /ru/catalog/krem" });
  await assert.rejects(category(["kremy"], "uk", {}), { message: "308 /catalog/oblychchya/kremy" });
  for (const locale of ["uk", "ru"]) {
    await assert.rejects(product(["report-check", "piling"], locale, {}), { message: "404" });
    await assert.rejects(category(["report-check", "kremy"], locale, {}), { message: "404" });
    await assert.rejects(product(["unknown"], locale, {}), { message: "404" });
    await assert.rejects(category(["unknown"], locale, {}), { message: "404" });
  }
  console.log("Localized entity routing fixtures passed (Ukrainian and Russian).");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
