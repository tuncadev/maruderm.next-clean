import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
function load(path, overrides = {}, globals = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const exports = {};
  const resolve = (id) => {
    if (id in overrides) return overrides[id];
    if (id.endsWith(".css")) return { page: "page", inline: "inline", reload: "reload" };
    if (id.startsWith("@/") || id.startsWith(".")) {
      const base = id.startsWith("@/") ? `../src/${id.slice(2)}` : new URL(id, new URL(path, import.meta.url)).href;
      return load(base + (existsSync(new URL(base + ".tsx", import.meta.url)) ? ".tsx" : ".ts"), overrides, globals);
    }
    return require(id);
  };
  runInNewContext(outputText, { exports, require: resolve, ...globals });
  return exports;
}

const Recovery = load("../src/components/errors/RecoveryMessage.tsx").default;

test("recovery messages are localized and never render technical error details", () => {
  for (const [locale, text, button] of [
    ["uk", "Сталася помилка", "Оновити сторінку"],
    ["ru", "Произошла ошибка", "Обновить страницу"],
  ]) {
    const html = renderToStaticMarkup(React.createElement(Recovery, { locale, page: true, error: new Error("Minified React error #441; secret") }));
    assert.ok(html.includes(text));
    assert.ok(html.includes(button));
    assert.ok(html.includes('role="alert"'));
    assert.ok(html.includes('type="button"'));
    assert.ok(!html.includes("#441") && !html.includes("secret"));
  }
});

test("reload is a user action, with no automatic refresh or form resubmission", () => {
  let reloads = 0;
  const Component = load("../src/components/errors/RecoveryMessage.tsx", {}, {
    window: { location: { reload: () => reloads++ } },
  }).default;
  const tree = Component({ locale: "uk" });
  assert.equal(reloads, 0);
  tree.props.children.find((child) => child?.type === "button").props.onClick();
  assert.equal(reloads, 1);
});

test("route boundary uses the active language", () => {
  const Boundary = load("../src/app/error.tsx", {
    "@/i18n/StorefrontI18nProvider": { useStorefrontI18n: () => ({ locale: "ru" }) },
  }).default;
  assert.ok(renderToStaticMarkup(React.createElement(Boundary)).includes("Произошла ошибка"));
});

test("global boundary renders a complete document without layout providers", () => {
  const Boundary = load("../src/app/global-error.tsx").default;
  const html = renderToStaticMarkup(React.createElement(Boundary));
  assert.ok(html.includes('<html lang="uk">'));
  assert.ok(html.includes("<body"));
  assert.ok(html.includes("Оновити сторінку"));
});

test("global boundary detects Russian from the browser URL without a provider", () => {
  const Boundary = load("../src/app/global-error.tsx", {
    react: { ...React, useSyncExternalStore: (_subscribe, snapshot) => snapshot() },
  }, { window: { location: { pathname: "/ru/checkout" } } }).default;
  const html = renderToStaticMarkup(React.createElement(Boundary));
  assert.ok(html.includes('<html lang="ru">'));
  assert.ok(html.includes("Обновить страницу"));
});

test("cart bootstrap and mutation errors use safe localized recovery copy", async () => {
  for (const locale of ["uk", "ru"]) {
    const effects = [];
    const updates = [];
    let index = 0;
    const fail = async () => { throw new Error("Minified React error #441; private detail"); };
    const { CartProvider } = load("../src/components/cart/CartProvider.tsx", {
      react: {
        ...React,
        useEffect: (effect) => effects.push(effect),
        useCallback: (callback) => callback,
        useState: (initial) => {
          const stateIndex = index++;
          return [initial, (value) => updates.push({ stateIndex, value })];
        },
      },
      "@/i18n/StorefrontI18nProvider": { useStorefrontI18n: () => ({ locale }) },
      "@/app/actions/cart": { getCartAction: fail, addToCartAction: fail },
    });
    const tree = CartProvider({ children: null });
    effects[0]();
    await new Promise(setImmediate);
    await tree.props.value.addItem(123);
    const errors = updates.filter((update) => update.stateIndex === 3 && update.value);
    assert.equal(errors.length, 2);
    const copy = load("../src/lib/storefrontError.ts").storefrontErrorCopy[locale];
    assert.ok(errors.every((update) => update.value === copy.message));
  }
});
