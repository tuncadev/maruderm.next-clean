import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const { outputText } = ts.transpileModule(readFileSync(new URL("../src/lib/cart.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});

function harness(responses, { nonce = "expired", session = { user: "fixture" }, token } = {}) {
  const requests = [];
  let cleared = 0;
  const dependencies = {
    "@/lib/session": {
      getSession: async () => session,
      basicAuthHeader: () => "Basic fixture",
      clearSession: async () => { cleared++; session = null; },
    },
    "@/lib/cartSession": {
      getCartToken: async () => token,
      getCartNonce: async () => nonce,
      storeCartTokens: async (headers) => {
        nonce = headers.get("nonce") ?? nonce;
        token = headers.get("cart-token") ?? token;
      },
    },
    "@/lib/url": {},
  };
  const exports = {};
  runInNewContext(outputText, {
    exports, require: (id) => dependencies[id], Headers,
    process: { env: { WORDPRESS_URL: "https://store.example" } },
    fetch: async (url, init) => {
      requests.push({ path: new URL(url).pathname, ...init });
      assert.ok(responses.length, "unexpected retry");
      const { status = 200, body = {}, headers = {}, error } = responses.shift();
      if (error) throw error;
      return new Response(JSON.stringify(body), { status, headers });
    },
  });
  return { request: exports.storeApiRawRequest, requests, get cleared() { return cleared; } };
}

const mutation = { method: "POST", needsNonce: true, body: '{"payment_method":"hutko"}' };
const rejection = (status = 403) => ({ status, body: {
  code: status === 401 ? "woocommerce_rest_missing_nonce" : "woocommerce_rest_invalid_nonce",
  message: "Nonce is invalid.",
} });

test("expired/missing nonce refreshes in the same authenticated session before one checkout retry", async () => {
  for (const status of [401, 403]) {
    const h = harness([rejection(status), { headers: { nonce: "fresh" } }, { body: { order_id: 123 } }]);
    const result = await h.request("/checkout", mutation);
    assert.equal(result.order_id, 123);
    assert.deepEqual(h.requests.map((r) => r.path), ["/wp-json/wc/store/v1/checkout", "/wp-json/wc/store/v1/cart", "/wp-json/wc/store/v1/checkout"]);
    assert.equal(h.requests[0].headers.get("Nonce"), "expired");
    assert.equal(h.requests[2].headers.get("Nonce"), "fresh");
    assert.equal(h.requests[2].body, mutation.body);
    assert.ok(h.requests.every((r) => r.headers.get("Authorization") === "Basic fixture"));
    assert.equal(h.cleared, 0);
  }
});

test("repeated nonce rejection stops without logging the customer out", async () => {
  const h = harness([rejection(401), { headers: { nonce: "fresh" } }, rejection(401)]);
  await assert.rejects(h.request("/checkout", mutation), /Nonce is invalid/);
  assert.equal(h.requests.length, 3);
  assert.equal(h.cleared, 0);
});

test("payment failures and unrelated forbidden responses are not retried", async () => {
  for (const status of [400, 403, 500]) {
    const h = harness([{ status, body: { code: "payment_failed", message: "Declined" } }]);
    await assert.rejects(h.request("/checkout", mutation), /Declined/);
    assert.equal(h.requests.length, 1);
  }
});

test("new guest mutation uses the cart token established by its bootstrap request", async () => {
  const h = harness([{ headers: { nonce: "fresh", "cart-token": "guest-cart" } }, {}], { nonce: null, session: null });
  await h.request("/cart/update-customer", mutation);
  assert.equal(h.requests[1].headers.get("Cart-Token"), "guest-cart");
  assert.equal(h.requests[1].headers.get("Nonce"), "fresh");
});

test("successful mutations are sent only once", async () => {
  const h = harness([{ body: { order_id: 456 } }]);
  assert.equal((await h.request("/checkout", mutation)).order_id, 456);
  assert.equal(h.requests.length, 1);
});

test("an ambiguous network failure never replays an order submission", async () => {
  const h = harness([{ error: new TypeError("fetch failed") }]);
  await assert.rejects(h.request("/checkout", mutation), /fetch failed/);
  assert.equal(h.requests.length, 1);
});
