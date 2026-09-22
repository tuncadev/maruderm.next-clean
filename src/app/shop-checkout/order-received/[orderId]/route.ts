import { NextRequest, NextResponse } from "next/server";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";

export async function GET(request: NextRequest) {
  const locale = await getRequestLocale();
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");

  return NextResponse.redirect(new URL(localizePathname("/checkout/payment/error", locale), `${protocol}://${host}`), 307);
}
