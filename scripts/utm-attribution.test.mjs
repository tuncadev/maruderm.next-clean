import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanUtm, readUtm } from "../src/lib/utmAttribution.ts";

test("captures the Meta template fields while ignoring other URL parameters", () => {
  assert.deepEqual(readUtm("?utm_source=ig&utm_medium=paid_social&utm_campaign=Догляд+%7C+November&utm_id=123&utm_content=456&fbclid=test"), {
    utm_source: "ig", utm_medium: "paid_social", utm_campaign: "Догляд | November", utm_id: "123", utm_content: "456",
  });
});

test("rejects unexpanded macros, email addresses, URLs and oversized inputs", () => {
  assert.equal(readUtm("?utm_source={{site_source_name}}&utm_campaign=a%40b.com&utm_content=https%3A%2F%2Fexample.com"), undefined);
  assert.deepEqual(cleanUtm({ utm_campaign: "a".repeat(161), utm_id: 123, utm_medium: " paid_social " }), { utm_medium: "paid_social" });
});

test("analytics proxy drops unconsented visits and forwards UTM only with page views", async () => {
  const { readFileSync } = await import("node:fs");
  const { runInNewContext } = await import("node:vm");
  const { default: ts } = await import("typescript");
  const source = readFileSync(new URL("../src/app/api/analytics/route.ts", import.meta.url), "utf8");
  const exports = {};
  let consent = false;
  const forwarded = [];
  const modules = {
    "@/lib/session": { getSession: async () => null },
    "next/headers": { cookies: async () => ({ get: () => ({ value: String(consent) }) }) },
    "node:net": { isIP: () => 0 },
    "@/lib/consent": { CONSENT_COOKIE: "fixture", parseConsent: (value) => ({ analytics: value === "true" }) },
    "@/lib/utmAttribution": { cleanUtm },
  };
  runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, {
    exports, require: (name) => modules[name], URL, Response, process: { env: { WORDPRESS_URL: "https://fixture.invalid" } },
    fetch: async (_url, options) => { forwarded.push(JSON.parse(options.body)); return Response.json({}, { status: 201 }); },
  });
  const post = (eventType) => exports.POST(new Request("https://fixture.invalid/api/analytics", {
    method: "POST",
    body: JSON.stringify({ sessionId: "fixture", eventType, path: "/catalog", utm: { utm_id: "123", utm_content: "456" } }),
  }));
  assert.equal((await post("page_view")).status, 403);
  assert.equal(forwarded.length, 0);
  consent = true;
  assert.equal((await post("page_view")).status, 201);
  assert.deepEqual(forwarded[0].utm, { utm_id: "123", utm_content: "456" });
  await post("category_view");
  assert.equal(forwarded[1].utm, undefined);
});
