import type { NextConfig } from "next";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

const nextConfig: NextConfig = {
  output: "standalone",
  htmlLimitedBots: /.*/,
  allowedDevOrigins: ["maruderm.next"],
  images: {
    minimumCacheTTL: 604800,
  },
  async rewrites() {
    return [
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
