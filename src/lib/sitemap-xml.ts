import type { MetadataRoute } from "next";

function escapeXml(value: string | number): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export class SitemapXmlSerializer {
  serialize(entries: MetadataRoute.Sitemap): string {
    const urls = entries.map((entry) => this.serializeEntry(entry)).join("");

    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      urls,
      "</urlset>",
    ].join("\n");
  }

  private serializeEntry(entry: MetadataRoute.Sitemap[number]): string {
    const alternates = Object.entries(entry.alternates?.languages ?? {})
      .flatMap(([language, url]) => url
        ? [`<xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(url)}" />`]
        : [])
      .join("");
    const images = (entry.images ?? [])
      .map((url) => `<image:image><image:loc>${escapeXml(url)}</image:loc></image:image>`)
      .join("");
    const lastModified = entry.lastModified
      ? `<lastmod>${escapeXml(entry.lastModified instanceof Date ? entry.lastModified.toISOString() : entry.lastModified)}</lastmod>`
      : "";
    const changeFrequency = entry.changeFrequency ? `<changefreq>${escapeXml(entry.changeFrequency)}</changefreq>` : "";
    const priority = entry.priority === undefined ? "" : `<priority>${escapeXml(entry.priority)}</priority>`;

    return `<url><loc>${escapeXml(entry.url)}</loc>${alternates}${images}${lastModified}${changeFrequency}${priority}</url>`;
  }
}
