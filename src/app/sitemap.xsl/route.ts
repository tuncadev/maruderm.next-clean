const STYLESHEET = String.raw`<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  exclude-result-prefixes="sitemap image xhtml">
  <xsl:output method="html" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html lang="uk">
      <head>
        <title>XML Sitemap — Maruderm Україна</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; color: #20231f; background: #f5f6f2; font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
          main { width: min(1180px, calc(100% - 32px)); margin: 48px auto; }
          header { margin-bottom: 24px; }
          .eyebrow { margin: 0 0 6px; color: #657064; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
          h1 { margin: 0; font-size: clamp(28px, 4vw, 42px); line-height: 1.15; }
          .intro { max-width: 760px; margin: 12px 0 0; color: #5d655b; }
          .summary { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
          .pill { padding: 6px 11px; border: 1px solid #dfe2da; border-radius: 999px; background: #fff; color: #4a5348; font-size: 13px; }
          .table-wrap { overflow: hidden; border: 1px solid #dfe2da; border-radius: 14px; background: #fff; box-shadow: 0 12px 35px rgba(25, 34, 24, .06); }
          table { width: 100%; border-collapse: collapse; }
          th { padding: 13px 16px; color: #60695e; background: #f0f2ed; font-size: 12px; letter-spacing: .06em; text-align: left; text-transform: uppercase; }
          td { padding: 13px 16px; border-top: 1px solid #eceee8; vertical-align: top; }
          tr:hover td { background: #fafbf8; }
          a { color: #235b3a; text-decoration: none; overflow-wrap: anywhere; }
          a:hover { text-decoration: underline; }
          .number { width: 68px; color: #80877e; }
          .compact { width: 105px; white-space: nowrap; }
          .url { font-weight: 600; }
          .muted { margin-top: 3px; color: #7b8279; font-size: 12px; font-weight: 400; }
          footer { margin-top: 18px; color: #6b7369; font-size: 13px; }
          @media (max-width: 720px) {
            main { width: min(100% - 20px, 1180px); margin: 24px auto; }
            .table-wrap { overflow-x: auto; }
            table { min-width: 720px; }
          }
        </style>
      </head>
      <body>
        <main>
          <header>
            <p class="eyebrow">Maruderm Україна</p>
            <h1>XML Sitemap</h1>
            <p class="intro">Ця карта сайту створена для пошукових систем. Вона містить усі канонічні сторінки магазину, мовні версії та зображення товарів.</p>
            <div class="summary">
              <span class="pill"><xsl:value-of select="count(sitemap:urlset/sitemap:url)" /> URLs</span>
              <span class="pill"><xsl:value-of select="count(sitemap:urlset/sitemap:url/image:image)" /> images</span>
              <span class="pill">Updated automatically</span>
            </div>
          </header>
          <div class="table-wrap">
            <table>
              <thead><tr><th class="number">#</th><th>URL</th><th class="compact">Images</th><th class="compact">Languages</th><th class="compact">Frequency</th><th class="compact">Priority</th></tr></thead>
              <tbody>
                <xsl:for-each select="sitemap:urlset/sitemap:url">
                  <tr>
                    <td class="number"><xsl:value-of select="position()" /></td>
                    <td><a class="url" href="{sitemap:loc}"><xsl:value-of select="sitemap:loc" /></a><div class="muted"><xsl:choose><xsl:when test="contains(sitemap:loc, '/tovar/')">Product</xsl:when><xsl:when test="contains(sitemap:loc, '/catalog/') or substring(sitemap:loc, string-length(sitemap:loc) - 7) = '/catalog'">Category</xsl:when><xsl:otherwise>Page</xsl:otherwise></xsl:choose></div></td>
                    <td class="compact"><xsl:value-of select="count(image:image)" /></td>
                    <td class="compact"><xsl:value-of select="count(xhtml:link)" /></td>
                    <td class="compact"><xsl:value-of select="sitemap:changefreq" /></td>
                    <td class="compact"><xsl:value-of select="sitemap:priority" /></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>
          <footer>Generated automatically by Maruderm. Search engines read the underlying XML data directly.</footer>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;

export const revalidate = 86400;

export function GET(): Response {
  return new Response(STYLESHEET, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
