"use server";

import { updateCustomerAddress, selectShippingRate, type Address, type Cart } from "@/lib/cart";
import { submitCheckout, type CheckoutResult } from "@/lib/checkout";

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
}): Promise<CheckoutResult> {
  return submitCheckout(input);
}
