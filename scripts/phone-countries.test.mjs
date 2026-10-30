import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/phone-countries.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const phone = {};
runInNewContext(outputText, { exports: phone, Intl });

test("Ukrainian numbers in any common format normalize to +380 XX XXX XX XX", () => {
  const ukraine = phone.UKRAINE;
  for (const input of ["0671234567", "380671234567", "+380 67 123 45 67", "67 123 45 67"]) {
    const { country, national } = phone.splitPhone(input);
    assert.equal(country.code, "UA");
    assert.equal(phone.joinPhone(ukraine, phone.nationalDigits(national, ukraine)), "+380 67 123 45 67");
  }
});

test("validation requires a known code and the right length", () => {
  assert.equal(phone.validPhone("+380 67 123 45 67"), true);
  assert.equal(phone.validPhone("+380 67 123 45"), false);
  assert.equal(phone.validPhone("0671234567"), false);
  assert.equal(phone.validPhone("+48 123 456 789"), true);
});

test("country names follow the storefront language", () => {
  assert.equal(phone.phoneCountryName(phone.UKRAINE, "uk"), "Україна");
  assert.equal(phone.phoneCountryName(phone.UKRAINE, "ru"), "Украина");
});
