import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function loadModule(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 },
  });
  const exports = {};
  runInNewContext(outputText, {
    exports,
    require(name) {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
  });
  return exports;
}

const order = loadModule("../src/lib/order.ts");

test("custom completed/cancelled statuses have localized labels and terminal filtering", () => {
  for (const status of ["KEYCRM_12", "keycrm-12", "wc-keycrm-12"]) {
    assert.equal(order.orderStatusLabel(status, "uk"), "Замовлення виконано");
    assert.equal(order.orderStatusLabel(status, "ru"), "Заказ выполнен");
    assert.equal(order.orderDisplayStatus(status), "completed");
  }
  assert.equal(order.orderStatusLabel("KEYCRM_19", "uk"), "Скасовано");
  assert.equal(order.orderDisplayStatus("KEYCRM_19"), "completed");
});

test("configured active stages are translated and unknown codes stay internal", () => {
  for (const status of ["KEYCRM_NEW", "CONFIRMED", "KEYCRM_20", "WAIT_PREPAYMENT", "TTN_CREATED", "READY_TO_SEND", "DEPARTING"]) {
    for (const locale of ["uk", "ru"]) {
      assert.match(order.orderStatusLabel(status, locale), /[А-Яа-яІіЇїЄє]/);
    }
    assert.equal(order.orderDisplayStatus(status), "active");
  }
  assert.equal(order.orderStatusLabel("KEYCRM_999", "uk"), "Статус уточнюється");
  assert.equal(order.orderStatusLabel("KEYCRM_999", "ru"), "Статус уточняется");
  for (const status of ["KEYCRM_20", "keycrm-20", "wc-keycrm-20"]) {
    assert.equal(order.orderStatusLabel(status, "uk"), "Оплачено");
    assert.equal(order.orderStatusLabel(status, "ru"), "Оплачено");
  }
});

test("dashboard uses recorded payment independently of fulfillment and enables completed reorder", async () => {
  const cases = [
    ["KEYCRM_12", "2026-09-03T10:00:00", true, true],
    ["KEYCRM_12", null, false, true],
    ["DEPARTING", "2026-09-03T10:00:00", true, false],
    ["PROCESSING", null, false, false],
    ["KEYCRM_20", "2026-09-18T10:11:43", true, false],
    ["COMPLETED", "2026-09-03T10:00:00", true, true],
    ["KEYCRM_19", null, false, false],
  ];
  const customer = loadModule("../src/lib/customer.ts", {
    "@/lib/order": order,
    "@/lib/session": { getSession: async () => ({}), basicAuthHeader: () => "fixture" },
    "@/lib/graphql": {
      fetchGraphQL: async (query) => {
        assert.match(query, /\bdatePaid\b/);
        return { customer: {
          id: "fixture",
          orders: { nodes: cases.map(([status, datePaid], index) => ({
            databaseId: index + 1, orderNumber: String(index + 1),
            date: "2026-09-03", status, datePaid, total: "100",
            paymentMethodTitle: "Card", shipping: {}, billing: {},
            shippingLines: { nodes: [] }, lineItems: { nodes: [] },
          })) },
        } };
      },
    },
  });
  const dashboard = await customer.getCustomerDashboard();
  cases.forEach(([, , paid, reorder], index) => {
    assert.equal(dashboard.orders[index].isPaid, paid);
    assert.equal(dashboard.orders[index].orderAgainEligible, reorder);
  });
  assert.equal(dashboard.orders[0].status, "COMPLETED");
});
