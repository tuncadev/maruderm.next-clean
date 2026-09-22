const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export interface NovaPoshtaCity {
  ref: string;
  name: string;
  state: string;
}

export interface NovaPoshtaWarehouse {
  ref: string;
  name: string;
  type: "warehouse" | "locker";
}

export async function searchNovaPoshtaCities(query: string): Promise<NovaPoshtaCity[]> {
  const res = await fetch(
    `${WORDPRESS_URL}/wp-json/maruderm/v1/nova-poshta/cities?query=${encodeURIComponent(query)}`,
    { cache: "no-store" },
  );

  if (!res.ok) return [];

  const data = (await res.json()) as { items: NovaPoshtaCity[] };

  return data.items;
}

export async function searchNovaPoshtaWarehouses(
  cityRef: string,
  query: string,
  page = 1,
): Promise<{ items: NovaPoshtaWarehouse[]; hasMore: boolean }> {
  const params = new URLSearchParams({ cityRef, query, page: String(page) });
  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/nova-poshta/warehouses?${params}`, {
    cache: "no-store",
  });

  if (!res.ok) return { items: [], hasMore: false };

  return (await res.json()) as { items: NovaPoshtaWarehouse[]; hasMore: boolean };
}

export async function applyNovaPoshtaWarehouse(input: {
  orderId: number;
  orderKey: string;
  city: NovaPoshtaCity;
  warehouse: NovaPoshtaWarehouse;
}): Promise<{ error?: string }> {
  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/nova-poshta/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: input.orderId,
      orderKey: input.orderKey,
      cityRef: input.city.ref,
      cityName: input.city.name,
      warehouseRef: input.warehouse.ref,
      warehouseName: input.warehouse.name,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    return { error: body.error ?? "Не вдалося зберегти відділення." };
  }

  return {};
}
