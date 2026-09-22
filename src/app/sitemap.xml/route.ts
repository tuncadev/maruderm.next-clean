import { SitemapDataProvider } from "@/lib/sitemap-data";
import { SitemapXmlSerializer } from "@/lib/sitemap-xml";

export const revalidate = 3600;

export async function GET(): Promise<Response> {
  const entries = await new SitemapDataProvider().entries();
  const xml = new SitemapXmlSerializer().serialize(entries);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
