import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function load(path, require, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  runInNewContext(outputText, { exports, require, ...globals });
  return exports;
}

function checkout(ids, selected = null, afterShipping = ids, failure = null) {
  const calls = [];
  const errors = [];
  const cart = { paymentMethods: ids, items: [], itemsCount: 1, totalHtml: "100", shippingRates: [] };
  // A minimal product keeps the checkout form mounted.
  cart.items = [{ key: "fixture", name: "Крем", image: "", quantity: 1 }];
  const states = [{ firstName: "Іван", lastName: "Тест", email: "", phone: "+380 67 123 45 67" }, "", "local_pickup", selected, null, null, false, false, null];
  const jsx = (type, props) => ({ type, props });
  const dependencies = {
    "react": { useState: () => {
      const isErrorState = states.length === 1;
      return [states.shift(), (value) => { if (isErrorState) errors.push(value); }];
    } },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "next/navigation": { useRouter: () => ({ push: () => {} }) },
    "@/components/cart/CartProvider": { useCart: () => ({ cart, ready: true, refresh: async () => calls.push("refresh") }) },
    "@/i18n/StorefrontI18nProvider": { useStorefrontI18n: () => ({ locale: "uk", dictionary: { ui: {} } }) },
    "@/i18n/pathname": { localizePathname: (path) => path },
    "@/lib/url": { imageDimensions: () => ({}) },
    "@/lib/bank-details": { bankDetailRows: () => [] },
    "@/components/PaymentBrands": { default: "payment-brands", PaymentProviderLogo: "provider-logo" },
    "@/lib/phone-countries": { validPhone: (phone) => phone === "+380 67 123 45 67" },
    "@/lib/storefrontError": { storefrontErrorCopy: { uk: { message: "Помилка" } } },
    "@/app/actions/checkout": {
      updateCheckoutAddressAction: async () => ({ shippingRates: [{ rateId: "local_pickup:1" }] }),
      selectShippingRateAction: async () => ({ ...cart, paymentMethods: afterShipping }),
      submitCheckoutAction: async (input) => { if (failure) throw failure; calls.push(input.paymentMethod); return {}; },
    },
  };
  const View = load("../src/components/checkout/CheckoutView.tsx", (id) => dependencies[id] ?? {}, {
    document: { cookie: "" },
  }).default;
  const tree = View({ initialContact: {} });
  const nodes = [];
  function visit(node) {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(tree);
  return { calls, errors, brands: nodes.filter((n) => n.type === "payment-brands"), providers: nodes.filter((n) => n.type === "provider-logo").map((n) => n.props.provider), radios: nodes.filter((n) => n.type === "input" && n.props.name === "paymentMethod"), submit: () => nodes.find((n) => n.type === "form").props.onSubmit({ preventDefault() {} }) };
}

test("disabled COD is hidden and the first method in display order is selected", async () => {
  const view = checkout(["bacs", "hutko"], "cod");
  assert.equal(view.radios.length, 2);
  assert.equal(view.brands.length, 1);
  assert.equal(view.radios[0].props.checked, true);
  await view.submit();
  assert.equal(view.calls[0], "hutko");
});

test("an enabled customer selection is retained", async () => {
  const view = checkout(["bacs", "hutko"], "bacs");
  assert.equal(view.radios[1].props.checked, true);
  await view.submit();
  assert.equal(view.calls[0], "bacs");
});

test("methods follow the owner's order and online cards show their provider logos", async () => {
  const view = checkout(["cod", "bacs", "novapay-gateway", "hutko"], "novapay-gateway");
  assert.equal(view.radios.length, 4);
  assert.deepEqual(view.providers, ["hutko", "novapay"]);
  assert.equal(view.brands.length, 2);
  assert.equal(view.radios[1].props.checked, true);
  await view.submit();
  assert.equal(view.calls[0], "novapay-gateway");
});

test("shipping removes eligibility: refresh without submitting a different payment method", async () => {
  const view = checkout(["cod", "bacs"], "cod", ["bacs"]);
  assert.equal(view.brands.length, 0);
  await view.submit();
  assert.deepEqual(view.calls, ["refresh"]);
});

test("empty or unsupported gateway lists never create an order", async () => {
  for (const ids of [[], ["unsupported_gateway"]]) {
    const view = checkout(ids);
    assert.equal(view.radios.length, 0);
    assert.equal(view.brands.length, 0);
    await view.submit();
    assert.deepEqual(view.calls, ["refresh"]);
  }
});


test("unexpected checkout failures show recovery copy instead of React or server details", async () => {
  const view = checkout(["bacs"], null, ["bacs"], new Error("Minified React error #441; private detail"));
  await view.submit();
  assert.deepEqual(view.errors, [null, "Помилка"]);
  assert.deepEqual(view.calls, ["refresh"]);
});
