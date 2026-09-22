import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/api/",
        "/cart",
        "/checkout",
        "/login",
        "/register",
        "/wishlist",
        "/ru/account",
        "/ru/api/",
        "/ru/cart",
        "/ru/checkout",
        "/ru/login",
        "/ru/register",
        "/ru/wishlist",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
