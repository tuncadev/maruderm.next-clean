"use server";

import { updateCustomerAddress, selectShippingRate, type Address, type Cart } from "@/lib/cart";
import { submitCheckout, type CheckoutResult } from "@/lib/checkout";
import { cookies } from "next/headers";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";

export async function updateCheckoutAddressAction(input: { billing: Address; shipping: Address }): Promise<Cart> {
  return updateCustomerAddress(input);
}

export async function selectShippingRateAction(rateId: string): Promise<Cart> {
  return selectShippingRate(rateId);
}

export async function submitCheckoutAction(input: {
  billing: Address;
  shipping: Address;
  paymentMethod: string;
  novaPoshta?: { cityRef: string; warehouseRef: string };
  language: "uk" | "ru";
  analyticsSession?: string;
}): Promise<CheckoutResult> {
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  const analyticsSession = consent?.analytics && typeof input.analyticsSession === "string"
    && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(input.analyticsSession) ? input.analyticsSession : undefined;

  return submitCheckout({ ...input, analyticsSession });
}
