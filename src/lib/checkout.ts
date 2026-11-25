import { storeApiRawRequest } from "@/lib/cart";
import type { Address } from "@/lib/cart";

export interface CheckoutResult {
  orderId: number;
  orderKey: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  redirectUrl: string;
}

interface StoreApiCheckoutResponse {
  order_id: number;
  order_key: string;
  order_number: string;
  status: string;
  payment_result: { payment_status: string; redirect_url: string } | null;
}

export async function submitCheckout(input: {
  billing: Address;
  shipping: Address;
  paymentMethod: string;
  novaPoshta?: { cityRef: string; warehouseRef: string };
  language: "uk" | "ru";
  analyticsSession?: string;
}): Promise<CheckoutResult> {
  const data = await storeApiRawRequest<StoreApiCheckoutResponse>("/checkout", {
    method: "POST",
    needsNonce: true,
    headers: {
      "X-Maruderm-Retail-Checkout": "1",
      ...(input.analyticsSession ? { "X-Maruderm-Analytics-Session": input.analyticsSession } : {}),
    },
    body: JSON.stringify({
      billing_address: {
        first_name: input.billing.firstName,
        last_name: input.billing.lastName,
        company: input.billing.company,
        address_1: input.billing.address1,
        address_2: input.billing.address2,
        city: input.billing.city,
        state: input.billing.state,
        postcode: input.billing.postcode,
        country: input.billing.country || "UA",
        email: input.billing.email,
        phone: input.billing.phone,
      },
      shipping_address: {
        first_name: input.shipping.firstName,
        last_name: input.shipping.lastName,
        company: input.shipping.company,
        address_1: input.shipping.address1,
        address_2: input.shipping.address2,
        city: input.shipping.city,
        state: input.shipping.state,
        postcode: input.shipping.postcode,
        country: input.shipping.country || "UA",
        phone: input.shipping.phone,
      },
      payment_method: input.paymentMethod,
      payment_data: [
        { key: "maruderm_language", value: input.language },
        ...(input.novaPoshta ? [
          { key: "maruderm_np_city_ref", value: input.novaPoshta.cityRef },
          { key: "maruderm_np_warehouse_ref", value: input.novaPoshta.warehouseRef },
        ] : []),
      ],
    }),
  });

  return {
    orderId: data.order_id,
    orderKey: data.order_key,
    orderNumber: data.order_number,
    status: data.status,
    paymentStatus: data.payment_result?.payment_status ?? "",
    redirectUrl: data.payment_result?.redirect_url ?? "",
  };
}
