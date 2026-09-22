"use server";

import { subscribeToNewsletter, type SubscriptionCode } from "@/lib/subscription";

export type SubscriptionState = { code?: SubscriptionCode };

export async function subscribeAction(
  _previousState: SubscriptionState,
  formData: FormData,
): Promise<SubscriptionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const marketingConsent = formData.get("marketingConsent") === "yes";
  const company = String(formData.get("company") ?? "").trim();

  if (!/^\S+@\S+\.\S+$/.test(email)) return { code: "invalid_email" };
  if (!marketingConsent) return { code: "consent_required" };

  return {
    code: await subscribeToNewsletter({ email, marketingConsent, company, locale: "uk" }),
  };
}
