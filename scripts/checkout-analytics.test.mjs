import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const id = "cbf79049-9a10-46bd-b07c-e81ba5303f38";
const address = {};
const context = (path, modules) => {
  const exports = {};
  runInNewContext(ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, {
    exports, require: (module) => modules[module],
  });
  return exports;
};

test("the server action removes checkout analytics when consent is absent and rejects malformed IDs", async () => {
  let consent = false;
  const actions = context("../src/app/actions/checkout.ts", {
    "@/lib/cart": {},
    "@/lib/checkout": { submitCheckout: async (input) => input },
    "next/headers": { cookies: async () => ({ get: () => ({ value: "fixture" }) }) },
    "@/lib/consent": { CONSENT_COOKIE: "fixture", parseConsent: () => ({ analytics: consent }) },
  });
  const details = { billing: address, shipping: address, paymentMethod: "cod", language: "uk" };
  assert.equal((await actions.submitCheckoutAction({ ...details, analyticsSession: id })).analyticsSession, undefined);
  consent = true;
  assert.equal((await actions.submitCheckoutAction({ ...details, analyticsSession: "not-a-uuid" })).analyticsSession, undefined);
  assert.equal((await actions.submitCheckoutAction({ ...details, analyticsSession: id })).analyticsSession, id);
});

test("attribution is a request header, never part of payment data", async () => {
  const requests = [];
  const checkout = context("../src/lib/checkout.ts", {
    "@/lib/cart": { storeApiRawRequest: async (path, options) => { requests.push({ path, options }); return { order_id: 42 }; } },
  });
  await checkout.submitCheckout({ billing: address, shipping: address, paymentMethod: "bacs", language: "uk", analyticsSession: id });
  assert.equal(requests[0].path, "/checkout");
  assert.equal(requests[0].options.headers["X-Maruderm-Retail-Checkout"], "1");
  assert.equal(requests[0].options.headers["X-Maruderm-Analytics-Session"], id);
  assert.equal(requests[0].options.needsNonce, true);
  assert.equal(requests[0].options.body.includes(id), false);
});
