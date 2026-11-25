import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const tracker = ts.transpileModule(readFileSync(new URL("../src/components/AnalyticsTracker.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function eventsFor(path, analytics) {
  const events = [];
  const exports = {};
  const browser = {
    location: { search: "" },
    setTimeout() {}, clearTimeout() {},
    addEventListener() {}, removeEventListener() {},
    querySelectorAll: () => [],
  };
  const modules = {
    react: { useEffect: (effect) => effect(), useRef: () => ({ current: 0 }) },
    "next/navigation": { usePathname: () => path },
    "@/components/consent/ConsentProvider": { useConsent: () => ({ choices: { analytics } }) },
    "@/lib/analytics": {
      clearAnalyticsSession() {},
      navigationContext: () => ({}),
      sendAnalyticsEvent: (event) => events.push(event.eventType),
    },
    "@/lib/utmAttribution": { readUtm: () => undefined },
    "@/i18n/pathname": { stripLocalePrefix: (value) => value.replace(/^\/ru(?=\/)/, "") },
  };
  runInNewContext(tracker, {
    exports, require: (name) => modules[name], window: browser, document: browser,
    IntersectionObserver: class { observe() {} disconnect() {} },
  });
  exports.default();
  return events;
}

test("tracks both checkout and hosted card confirmation only with analytics consent", () => {
  for (const path of ["/checkout/success", "/checkout/payment/success", "/ru/checkout/payment/success"]) {
    assert.deepEqual(eventsFor(path, true), ["page_view", "checkout_completed"]);
    assert.deepEqual(eventsFor(path, false), []);
  }
});

test("does not count declined, failed, or unrelated checkout routes as confirmation", () => {
  for (const path of ["/checkout/payment/declined", "/checkout/payment/error", "/catalog"]) {
    assert.equal(eventsFor(path, true).includes("checkout_completed"), false);
  }
  assert.deepEqual(eventsFor("/checkout", true), ["page_view", "checkout_started"]);
});
