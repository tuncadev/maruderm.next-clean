import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function compile(path) {
  return ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
}

const consentSource = compile("../src/lib/consent.ts");
const pixelSource = compile("../src/lib/metaPixel.ts");

function harness() {
  const consent = {};
  runInNewContext(consentSource, { exports: consent });
  const scripts = [];
  const clearedCookies = [];
  let cookie = "";
  const document = {
    get cookie() { return cookie; },
    set cookie(value) {
      if (value.includes("Max-Age=0")) clearedCookies.push(value);
      else cookie = value;
    },
    getElementById: (id) => scripts.find((script) => script.id === id),
    createElement: () => ({ remove() { scripts.splice(scripts.indexOf(this), 1); } }),
    head: { appendChild: (script) => scripts.push(script) },
  };
  const window = {};
  const exports = {};
  runInNewContext(pixelSource, {
    exports, window, document,
    location: { hostname: "www.maruderm.com.ua", protocol: "https:" },
    require: () => consent,
  });
  return {
    ...exports, window, scripts, clearedCookies,
    choose(marketing, version = consent.CONSENT_VERSION) {
      cookie = `maruderm_consent=${encodeURIComponent(JSON.stringify({
        necessary: true, functional: false, analytics: true, marketing,
        version, updatedAt: new Date().toISOString(),
      }))}`;
    },
    queue: () => Array.from(window.fbq?.queue ?? [], (command) => Array.from(command)),
  };
}

test("absent, analytics-only, and outdated consent never load Meta or send events", () => {
  const h = harness();
  h.trackMetaPageView("/");
  h.choose(false);
  h.trackMetaPageView("/catalog");
  h.choose(true, 1);
  h.trackMetaPageView("/catalog");
  assert.equal(h.scripts.length, 0);
  assert.equal(h.window.fbq, undefined);
});

test("marketing consent loads the supplied pixel once and tracks distinct navigations", () => {
  const h = harness();
  h.choose(true);
  for (const path of ["/", "/", "/catalog", "/ru/catalog", "/"]) h.trackMetaPageView(path);
  assert.equal(h.scripts.length, 1);
  assert.equal(h.scripts[0].src, "https://connect.facebook.net/en_US/fbevents.js");
  assert.deepEqual(h.queue().filter(([name]) => name === "init"), [["init", "1457829669604773"]]);
  assert.equal(h.queue().filter(([name]) => name === "track").length, 1);
  assert.equal(h.queue().filter(([name]) => name === "trackSingle").length, 3);
  assert.equal(h.window.fbq.disablePushState, true);
  assert.ok(h.queue().filter(([name]) => name === "track").every((command) => command[1] === "PageView"));
  assert.ok(h.queue().every(([name, choice]) => !(name === "consent" && choice === "revoke")),
    "a startup revoke would prevent the real vendor from draining the queue");
});

test("withdrawal before script load discards queued views and grants; renewed consent works", () => {
  const h = harness();
  h.choose(true);
  h.trackMetaPageView("/");
  h.choose(false);
  h.revokeMetaConsent();
  h.trackMetaPageView("/catalog");
  assert.deepEqual(h.queue(), [["consent", "revoke"]]);
  assert.deepEqual(h.queue()[0], ["consent", "revoke"]);
  assert.ok(h.clearedCookies.some((cookie) => cookie.startsWith("_fbp=") && cookie.includes("Domain=maruderm.com.ua")));
  assert.ok(h.clearedCookies.some((cookie) => cookie.startsWith("_fbc=")));
  h.choose(true);
  h.trackMetaPageView("/");
  assert.equal(h.scripts.length, 1);
  assert.equal(h.queue().filter(([name]) => name === "init").length, 1);
  assert.equal(h.queue().filter(([name]) => name === "track").length, 1);
  assert.ok(h.queue().every(([name, choice]) => !(name === "consent" && choice === "revoke")));
});

test("withdrawal after vendor load revokes consent and prevents subsequent views", () => {
  const h = harness();
  h.choose(true);
  h.trackMetaPageView("/");
  const calls = [];
  h.window.fbq.callMethod = (...args) => calls.push(args);
  h.choose(false);
  h.revokeMetaConsent();
  h.trackMetaPageView("/catalog");
  assert.deepEqual(calls, [["consent", "revoke"]]);
  h.choose(true);
  h.trackMetaPageView("/catalog");
  assert.deepEqual(calls.slice(-2), [["consent", "grant"], ["trackSingle", "1457829669604773", "PageView"]]);
});
