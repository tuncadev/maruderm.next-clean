const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const cache = new Map();
const calls = [];
const catalog = (locale) => ({
  products: [{
    name: `${locale} product`,
    url: `https://maruderm.dev/${locale === "ru" ? "ru/" : ""}tovar/parent/leaf/?ref=old#details`,
    categoryLabel: `${locale} care`, price: 630.01, inStock: false,
  }],
  categoryOptions: [{
    label: `${locale} category`, description: "Care",
    url: `/${locale === "ru" ? "ru/" : ""}catalog/parent/leaf/`,
  }],
});

// Load the actual route/document modules with project-equivalent compilation;
// replace only the catalog I/O so both flag states need no backend writes.
function load(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const mod = new Module(filename, module);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(path.dirname(filename));
  cache.set(filename, mod);
  mod.require = (id) => {
    if (id === "@/lib/catalog") return {
      getCatalog: async (locale) => { calls.push(locale); return catalog(locale); },
    };
    if (id.startsWith("@/") || id.startsWith(".")) {
      const base = id.startsWith("@/")
        ? path.join(root, "src", id.slice(2)) : path.resolve(path.dirname(filename), id);
      const source = [base, `${base}.ts`, `${base}.tsx`].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (source) return load(source);
    }
    return Module.createRequire(filename)(id);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX },
    fileName: filename,
  }).outputText, filename);
  return mod.exports;
}

async function main() {
  const original = process.env.MARUDERM_MULTILINGUAL_ENABLED;
  try {
    const { LlmDiscoveryDocument } = load(path.join(root, "src/lib/llm-discovery.ts"));
    const conciseRoute = load(path.join(root, "src/app/llms.txt/route.ts"));
    const expandedRoute = load(path.join(root, "src/app/llms-full.txt/route.ts"));
    for (const enabled of [false, true]) {
      process.env.MARUDERM_MULTILINGUAL_ENABLED = String(enabled);
      calls.length = 0;
      const concise = await conciseRoute.GET().text();
      const response = await expandedRoute.GET();
      const expanded = await response.text();
      assert.deepEqual(calls, enabled ? ["uk", "ru"] : ["uk"]);
      assert.match(response.headers.get("content-type"), /text\/plain; charset=utf-8/);
      assert.equal(response.status, 200);
      for (const body of [concise, expanded]) {
        assert.equal(body.includes("Russian"), enabled);
        assert.equal(body.includes("/ru"), enabled);
        assert.match(body, /authoritative for price, stock, ingredients, and usage instructions/);
        assert.match(body, /cosmetic care, not medical treatment/);
        for (const [, href] of body.matchAll(/\]\(([^)]+)\)/g)) {
          const url = new URL(href);
          assert.equal(url.origin, "https://www.maruderm.com.ua");
          assert.equal(url.search + url.hash, "");
          assert.ok(url.pathname === "/" || !url.pathname.endsWith("/"));
        }
      }
      assert.match(expanded, /https:\/\/www\.maruderm\.com\.ua\/tovar\/parent\/leaf\)/);
      assert.doesNotMatch(expanded, /630\.01|UAH|out of stock|in stock/);
      if (enabled) assert.match(expanded, /https:\/\/www\.maruderm\.com\.ua\/ru\/tovar\/parent\/leaf\)/);
      else assert.doesNotMatch(LlmDiscoveryDocument.expanded(catalog("uk"), catalog("ru")), /Russian|\/ru/);
    }
    console.log("LLM discovery checks passed: both language modes, catalog fetch gating, canonical URLs, live-page authority and no volatile commerce text.");
  } finally {
    if (original === undefined) delete process.env.MARUDERM_MULTILINGUAL_ENABLED;
    else process.env.MARUDERM_MULTILINGUAL_ENABLED = original;
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
