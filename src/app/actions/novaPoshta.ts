"use server";

import {
  searchNovaPoshtaCities,
  searchNovaPoshtaWarehouses,
  applyNovaPoshtaWarehouse,
  type NovaPoshtaCity,
  type NovaPoshtaWarehouse,
} from "@/lib/novaPoshta";

export async function searchNovaPoshtaCitiesAction(query: string): Promise<NovaPoshtaCity[]> {
  return searchNovaPoshtaCities(query);
}

export async function searchNovaPoshtaWarehousesAction(
  cityRef: string,
  query: string,
  page = 1,
): Promise<{ items: NovaPoshtaWarehouse[]; hasMore: boolean }> {
  return searchNovaPoshtaWarehouses(cityRef, query, page);
}

export async function applyNovaPoshtaWarehouseAction(input: {
  orderId: number;
  orderKey: string;
  city: NovaPoshtaCity;
  warehouse: NovaPoshtaWarehouse;
}): Promise<{ error?: string }> {
  return applyNovaPoshtaWarehouse(input);
}
