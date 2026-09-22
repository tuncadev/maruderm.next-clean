#!/usr/bin/env node

import { mkdir, writeFile } from "node:fs/promises";
import process from "node:process";

const pages = [
  ["dostavka-i-oplata", "dostavka-i-oplata"],
  ["povernennya", "povernennya"],
  ["kontakty", "kontakty"],
  ["faq", "faq"],
  ["umovy-ta-konfidentsiinist", "terms-and-privacy"],
  ["public-offer", "public-offer"],
];

const apiKey = process.env.GEMINI_API;
const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const sourceOrigin = process.env.WORDPRESS_URL || "https://maruderm.dev";
const outputDir = new URL("../src/content/ru/", import.meta.url);

if (!apiKey) throw new Error("GEMINI_API is required.");

await mkdir(outputDir, { recursive: true });

for (const [publicSlug, sourceSlug] of pages) {
  const sourceUrl = new URL(`/${sourceSlug}/`, sourceOrigin);
  sourceUrl.searchParams.set("maruderm_headless_source", "1");
  const response = await fetch(sourceUrl, {
    headers: { "X-Maruderm-Content-Source": "1" },
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`Source failed for ${publicSlug}: ${response.status}`);

  const source = await response.text();
  const title = source.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "Maruderm";
  const description = source.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] ?? "";
  const html = source.match(/<main(?:\s[^>]*)?>[\s\S]*?<\/main>/i)?.[0];
  if (!html) throw new Error(`Main content missing for ${publicSlug}`);

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const translationResponse = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "Translate Ukrainian ecommerce help, contact, legal, privacy, and public-offer content into accurate natural Russian for Ukraine. Preserve all HTML tags, attributes, links, IDs, classes, code identifiers, company names, contact data, dates, numbers, currencies, legal references, and factual meaning exactly. Translate only human-readable text and metadata. Do not summarize, omit, add, or reinterpret provisions. Return JSON only." }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify({ slug: publicSlug, title, description, html }) }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          required: ["title", "description", "html"],
          properties: { title: { type: "string" }, description: { type: "string" }, html: { type: "string" } },
          additionalProperties: false,
        },
      },
    }),
  });
  if (!translationResponse.ok) throw new Error(`Translation failed for ${publicSlug}: ${translationResponse.status} ${await translationResponse.text()}`);
  const payload = await translationResponse.json();
  const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
  const translated = JSON.parse(text || "null");
  if (!translated?.title || !translated?.html || !/[А-Яа-яЁё]/u.test(`${translated.title} ${translated.html}`)) throw new Error(`Invalid translation for ${publicSlug}`);
  const artifact = { slug: publicSlug, title: translated.title, description: translated.description, html: translated.html.replaceAll(`${sourceOrigin}/`, "/") };
  await writeFile(new URL(`${publicSlug}.json`, outputDir), `${JSON.stringify(artifact, null, 2)}\n`, "utf8");
  process.stdout.write(`translated ${publicSlug}\n`);
}
