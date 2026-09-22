import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

test("checkout carries carrier IDs in the order-creation request for every payment method", async () => {
  const source = readFileSync(new URL("../src/lib/checkout.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const requests = [];
  const exports = {};
  runInNewContext(outputText, { exports, require: () => ({
    storeApiRawRequest: async (path, options) => {
      requests.push({ path, body: JSON.parse(options.body) });
      return { order_id: 123, order_key: "fixture", payment_result: null };
    },
  }) });
  const address = { city: "Мерефа", state: "UA63", postcode: "", country: "UA" };
  for (const paymentMethod of ["cod", "bacs", "hutko"]) {
    await exports.submitCheckout({ billing: address, shipping: address, paymentMethod, language: "uk", novaPoshta: { cityRef: "city", warehouseRef: "locker" } });
    const request = requests.at(-1);
    assert.equal(request.path, "/checkout");
    assert.equal(request.body.shipping_address.state, "UA63");
    assert.equal(request.body.shipping_address.postcode, "");
    assert.equal(request.body.payment_method, paymentMethod);
    assert.deepEqual(Object.fromEntries(request.body.payment_data.map(({ key, value }) => [key, value])), {
      maruderm_language: "uk", maruderm_np_city_ref: "city", maruderm_np_warehouse_ref: "locker",
    });
  }
  await exports.submitCheckout({ billing: address, shipping: address, paymentMethod: "cod", language: "ru" });
  assert.deepEqual(requests.at(-1).body.payment_data, [{ key: "maruderm_language", value: "ru" }]);
});
