import { basicAuthHeader, getSession } from "@/lib/session";
import { cookies } from "next/headers";
import { isIP } from "node:net";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import { cleanUtm } from "@/lib/utmAttribution";
import type { AnalyticsEvent, AnalyticsEventType } from "@/lib/analytics";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

function endpoint(path: string): string {
  if (!WORDPRESS_URL) throw new Error("WORDPRESS_URL is not configured.");
  return new URL(path, WORDPRESS_URL).toString();
}

function visitorIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = forwarded || request.headers.get("x-real-ip")?.trim();

  return candidate && isIP(candidate) ? candidate : null;
}

export async function POST(request: Request) {
  const [body, session, cookieStore] = await Promise.all([request.json(), getSession(), cookies()]);
  const consent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value);
  if (!consent?.analytics) {
    return Response.json({ error: "Analytics consent is required." }, { status: 403 });
  }

  const input = body as Partial<AnalyticsEvent> & { sessionId?: unknown; sequenceNo?: unknown };
  const eventTypes: AnalyticsEventType[] = [
    "page_view", "engagement", "scroll_depth", "product_view", "category_view",
    "add_to_cart", "checkout_started", "checkout_step", "checkout_completed",
  ];
  if (typeof input.sessionId !== "string" || !eventTypes.includes(input.eventType as AnalyticsEventType)) {
    return Response.json({ error: "Invalid analytics event." }, { status: 422 });
  }

  const event = {
    sessionId: input.sessionId,
    eventType: input.eventType,
    path: input.path,
    objectType: input.objectType,
    objectId: input.objectId,
    objectName: input.objectName,
    categoryName: input.categoryName,
    checkoutStep: input.checkoutStep,
    scrollDepth: input.scrollDepth,
    durationMs: input.durationMs,
    sequenceNo: input.sequenceNo,
    referrerPath: input.referrerPath,
    referrerHost: input.referrerHost,
    utm: input.eventType === "page_view" ? cleanUtm(input.utm) : undefined,
    loggedIn: Boolean(session),
  };
  const visitorAddress = visitorIp(request);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session) headers.Authorization = basicAuthHeader(session);
  if (visitorAddress) headers["X-Maruderm-Visitor-IP"] = visitorAddress;

  const response = await fetch(endpoint("/wp-json/maruderm/v1/analytics/events"), {
    method: "POST",
    headers,
    body: JSON.stringify(event),
    cache: "no-store",
  });

  return Response.json(await response.json(), { status: response.status });
}

export async function GET(request: Request) {
  const productId = Number(new URL(request.url).searchParams.get("productId"));
  if (!Number.isInteger(productId) || productId <= 0) {
    return Response.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const response = await fetch(endpoint(`/wp-json/maruderm/v1/analytics/products/${productId}/views`), {
    cache: "no-store",
  });

  return Response.json(await response.json(), {
    status: response.status,
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
