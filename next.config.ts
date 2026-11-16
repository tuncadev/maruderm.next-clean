import type { NextConfig } from "next";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  htmlLimitedBots: /.*/,
  // Entity aliases and trailing slashes must reach their preferred URL in one
  // hop. Proxy performs the equivalent slash removal for other routes too.
  skipTrailingSlashRedirect: true,
  // Keep same-origin Proxy rewrites internal on the hosting loopback address
  // (127.1.x.x). NextURL normalizes it to localhost, which otherwise makes
  // /_not-found an external proxy request to a different, unbound address.
  skipProxyUrlNormalize: true,
  allowedDevOrigins: ["maruderm.next"],
  images: {
    minimumCacheTTL: 604800,
  },
  async rewrites() {
    return [
      {
        source: "/wholesale/:path*",
        destination: "http://127.1.11.130:3000/wholesale/:path*",
      },
      {
        source: "/ru",
        destination: "/",
      },
      {
        source: "/ru/:path*",
        destination: "/:path*",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/wholesale/:path*",
        has: [{ type: "host", value: "www.maruderm.com.ua" }],
        destination: "https://maruderm.com.ua/wholesale/:path*",
        permanent: true,
      },
      {
        source: "/:path((?!wholesale(?:/|$)).*)",
        has: [{ type: "host", value: "maruderm.com.ua" }],
        destination: "https://www.maruderm.com.ua/:path*",
        permanent: true,
      },
      {
        source: "/terms-and-privacy",
        destination: "/umovy-ta-konfidentsiinist",
        permanent: true,
      },
      {
        source: "/polityka-konfidenczijnosti",
        destination: "/umovy-ta-konfidentsiinist",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri/cocuk-gunes-kremleri",
        destination: "/catalog/sonczezahysnyj-doglyad/dytyachi-sonczezahysni-kremy",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri/gunes-sonrasi-bakim",
        destination: "/catalog/sonczezahysnyj-doglyad/doglyad-pislya-zasmagy",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri/bronzlastiricilar",
        destination: "/catalog/sonczezahysnyj-doglyad/zasoby-dlya-zasmagy",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri/yuz-gunes-kremleri",
        destination: "/catalog/sonczezahysnyj-doglyad/sonczezahysni-kremy-dlya-oblychchya",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri/vucut-gunes-kremleri",
        destination: "/catalog/sonczezahysnyj-doglyad/sonczezahysni-kremy-dlya-tila",
        permanent: true,
      },
      {
        source: "/catalog/gunes-bakim-urunleri",
        destination: "/catalog/sonczezahysnyj-doglyad",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
          },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/:locale(ru)?/rekvizyty",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:machineFile(robots\\.txt|llms\\.txt|llms-full\\.txt)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400",
          },
        ],
      },
      {
        source: "/:sitemapFile(sitemap\\.xml|sitemap\\.xsl)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
