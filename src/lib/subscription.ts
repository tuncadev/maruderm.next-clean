const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export type SubscriptionCode =
  | "pending_confirmation"
  | "already_subscribed"
  | "invalid_email"
  | "consent_required"
  | "rate_limited"
  | "service_unavailable"
  | "provider_error";

export async function subscribeToNewsletter(input: {
  email: string;
  marketingConsent: boolean;
  company: string;
  locale: string;
}): Promise<SubscriptionCode> {
  try {
    const response = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/subscription`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
    });
    const payload = (await response.json()) as { code?: SubscriptionCode };
    return payload.code ?? "provider_error";
  } catch {
    return "service_unavailable";
  }
}
