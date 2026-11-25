import type { UtmAttribution } from "./utmAttribution";

export type AnalyticsEventType =
  | "page_view"
  | "engagement"
  | "scroll_depth"
  | "product_view"
  | "category_view"
  | "add_to_cart"
  | "checkout_started"
  | "checkout_step"
  | "checkout_completed";

export interface AnalyticsEvent {
  eventType: AnalyticsEventType;
  path?: string;
  objectType?: "product" | "category" | "page";
  objectId?: number;
  objectName?: string;
  categoryName?: string;
  checkoutStep?: string;
  scrollDepth?: number;
  durationMs?: number;
  referrerPath?: string;
  referrerHost?: string;
  utm?: UtmAttribution;
}

const SESSION_KEY = "maruderm_analytics_session";
const SEQUENCE_KEY = "maruderm_analytics_sequence";
const PREVIOUS_PATH_KEY = "maruderm_analytics_previous_path";
let trackingExcluded = false;

function sessionId(): string {
  const existing = sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;

  const created = crypto.randomUUID();
  sessionStorage.setItem(SESSION_KEY, created);
  return created;
}

/** Read, but never create, an analytics identifier during checkout. */
export function existingAnalyticsSession(): string | undefined {
  try {
    return sessionStorage.getItem(SESSION_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function clearAnalyticsSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SEQUENCE_KEY);
  sessionStorage.removeItem(PREVIOUS_PATH_KEY);
  trackingExcluded = false;
}

export function navigationContext(path: string): { referrerPath?: string; referrerHost?: string } {
  const previousPath = sessionStorage.getItem(PREVIOUS_PATH_KEY) ?? undefined;
  sessionStorage.setItem(PREVIOUS_PATH_KEY, path);

  if (previousPath) return { referrerPath: previousPath };
  if (!document.referrer) return {};

  try {
    const referrer = new URL(document.referrer);
    return referrer.origin === location.origin
      ? { referrerPath: referrer.pathname }
      : { referrerHost: referrer.hostname };
  } catch {
    return {};
  }
}

export async function sendAnalyticsEvent(event: AnalyticsEvent): Promise<{ viewCount?: number | null } | null> {
  if (trackingExcluded) return null;

  try {
    const sequenceNo = Number(sessionStorage.getItem(SEQUENCE_KEY) ?? 0) + 1;
    sessionStorage.setItem(SEQUENCE_KEY, String(sequenceNo));
    const response = await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...event, sessionId: sessionId(), sequenceNo }),
      keepalive: true,
    });

    if (!response.ok) return null;

    const result = await response.json();
    if (result.excluded === true) {
      trackingExcluded = true;
      clearAnalyticsSession();
      trackingExcluded = true;
    }

    return result;
  } catch {
    return null;
  }
}
