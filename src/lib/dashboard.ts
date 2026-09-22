import { getSession, basicAuthHeader, clearSession } from "@/lib/session";
import { proxyMediaUrls } from "@/lib/url";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export interface DeliveryAddress {
  id: string;
  type: string;
  city: string;
  location: string;
  selected: boolean;
}

export interface LoyaltySummary {
  points: number;
  spend: number;
  tier: string;
  next_tier: string;
  remaining: number;
  progress: number;
}

export interface AccountDashboardData {
  loyalty: LoyaltySummary;
  addresses: DeliveryAddress[];
  avatarUrl: string;
  notificationProductIds: number[];
}

const EMPTY_DASHBOARD_DATA: AccountDashboardData = {
  loyalty: { points: 0, spend: 0, tier: "Member", next_tier: "", remaining: 0, progress: 0 },
  addresses: [],
  avatarUrl: "",
  notificationProductIds: [],
};

async function authorizedRequest(path: string, init: RequestInit = {}): Promise<Response | null> {
  const session = await getSession();

  if (!session) return null;

  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: basicAuthHeader(session) },
    cache: "no-store",
  });

  if (res.status === 401) {
    await clearSession();
    return null;
  }

  return res;
}

export async function getAccountDashboardData(): Promise<AccountDashboardData> {
  const res = await authorizedRequest("/account/dashboard");

  if (!res || !res.ok) return EMPTY_DASHBOARD_DATA;

  return proxyMediaUrls((await res.json()) as AccountDashboardData);
}

export async function addDeliveryAddress(input: {
  type: string;
  city: string;
  location: string;
}): Promise<{ addresses?: DeliveryAddress[]; error?: string }> {
  const res = await authorizedRequest("/account/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res) return { error: "Сесія застаріла. Увійдіть ще раз." };

  const data = (await res.json()) as { addresses?: DeliveryAddress[]; error?: string };

  return res.ok ? { addresses: data.addresses } : { error: data.error ?? "Не вдалося зберегти адресу." };
}

export async function uploadAccountAvatar(file: File): Promise<{ avatarUrl?: string; error?: string }> {
  const body = new FormData();
  body.set("avatar", file);

  const res = await authorizedRequest("/account/avatar", { method: "POST", body });

  if (!res) return { error: "Сесія застаріла. Увійдіть ще раз." };

  const data = (await res.json()) as { avatarUrl?: string; error?: string };

  return res.ok
    ? { avatarUrl: proxyMediaUrls(data.avatarUrl) }
    : { error: data.error ?? "Не вдалося завантажити зображення." };
}

export async function removeAccountAvatar(): Promise<void> {
  await authorizedRequest("/account/avatar/remove", { method: "POST" });
}

export async function toggleStockNotification(
  productId: number,
): Promise<{ active?: boolean; notificationProductIds?: number[]; error?: string }> {
  const res = await authorizedRequest("/account/notifications/toggle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });

  if (!res) return { error: "Сесія застаріла. Увійдіть ще раз." };

  const data = (await res.json()) as { active?: boolean; notificationProductIds?: number[]; error?: string };

  return res.ok
    ? { active: data.active, notificationProductIds: data.notificationProductIds }
    : { error: data.error ?? "Не вдалося оновити сповіщення." };
}
