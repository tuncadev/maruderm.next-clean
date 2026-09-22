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

function checkout(ids, selected = null, afterShipping = ids) {
  const calls = [];
  const cart = { paymentMethods: ids, items: [], itemsCount: 1, totalHtml: "100", shippingRates: [] };
  // A minimal product keeps the checkout form mounted.
  cart.items = [{ key: "fixture", name: "Крем", image: "", quantity: 1 }];
  const states = [{ firstName: "Іван", lastName: "Тест", email: "" }, "", "local_pickup", selected, null, null, false, null];
  const jsx = (type, props) => ({ type, props });
  const dependencies = {
    "react": { useState: () => [states.shift(), () => {}] },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "next/navigation": { useRouter: () => ({ push: () => {} }) },
    "@/components/cart/CartProvider": { useCart: () => ({ cart, ready: true, refresh: async () => calls.push("refresh") }) },
    "@/i18n/StorefrontI18nProvider": { useStorefrontI18n: () => ({ locale: "uk", dictionary: { ui: {} } }) },
    "@/i18n/pathname": { localizePathname: (path) => path },
    "@/lib/url": { imageDimensions: () => ({}) },
    "@/app/actions/checkout": {
      updateCheckoutAddressAction: async () => ({ shippingRates: [{ rateId: "local_pickup:1" }] }),
      selectShippingRateAction: async () => ({ ...cart, paymentMethods: afterShipping }),
      submitCheckoutAction: async (input) => { calls.push(input.paymentMethod); return {}; },
    },
  };
  const View = load("../src/components/checkout/CheckoutView.tsx", (id) => dependencies[id] ?? {}, {
    document: { cookie: "" },
  }).default;
  const tree = View({ initialContact: {}, bacsAccount: null });
  const nodes = [];
  function visit(node) {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(tree);
  return { calls, radios: nodes.filter((n) => n.type === "input" && n.props.name === "paymentMethod"), submit: () => nodes.find((n) => n.type === "form").props.onSubmit({ preventDefault() {} }) };
}

test("disabled COD is hidden and Woo's first supported method is selected", async () => {
  const view = checkout(["bacs", "hutko"], "cod");
  assert.equal(view.radios.length, 2);
  assert.equal(view.radios[0].props.checked, true);
  await view.submit();
  assert.equal(view.calls[0], "bacs");
});

test("an enabled customer selection is retained", async () => {
  const view = checkout(["bacs", "hutko"], "hutko");
  assert.equal(view.radios[1].props.checked, true);
  await view.submit();
  assert.equal(view.calls[0], "hutko");
});

test("shipping removes eligibility: refresh without submitting a different payment method", async () => {
  const view = checkout(["cod", "bacs"], "cod", ["bacs"]);
  await view.submit();
  assert.deepEqual(view.calls, ["refresh"]);
});

test("empty or unsupported gateway lists never create an order", async () => {
  for (const ids of [[], ["unsupported_gateway"]]) {
    const view = checkout(ids);
    assert.equal(view.radios.length, 0);
    await view.submit();
    assert.deepEqual(view.calls, ["refresh"]);
  }
});
