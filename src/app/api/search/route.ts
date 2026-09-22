import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";
import { normalizeLocale } from "@/i18n/config";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const term = searchParams.get("q")?.trim() ?? "";
  const locale = normalizeLocale(searchParams.get("language"));

  if (term.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchProducts(term, 6, locale);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
