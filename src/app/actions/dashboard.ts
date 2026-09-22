"use server";

import { revalidatePath } from "next/cache";
import {
  addDeliveryAddress,
  getAccountDashboardData,
  removeAccountAvatar,
  toggleStockNotification,
  uploadAccountAvatar,
  type AccountDashboardData,
} from "@/lib/dashboard";
import { updateCustomerProfile } from "@/lib/customer";
import { addToCart } from "@/lib/cart";
import type { OrderLineItem } from "@/lib/order";
import { normalizeLocale, type Locale } from "@/i18n/config";

function localizedError(error: string | undefined, locale: Locale, fallbackUk: string, fallbackRu: string): string {
  if (!error) return locale === "ru" ? fallbackRu : fallbackUk;
  if (locale !== "ru") return error;
  const known: Record<string, string> = {
    "Сесія застаріла. Увійдіть ще раз.": "Сессия устарела. Войдите снова.",
    "Не вдалося зберегти адресу.": "Не удалось сохранить адрес.",
    "Не вдалося зберегти зміни.": "Не удалось сохранить изменения.",
    "Не вдалося завантажити зображення.": "Не удалось загрузить изображение.",
    "Не вдалося оновити сповіщення.": "Не удалось обновить уведомление.",
  };
  return known[error] ?? error;
}

export async function getAccountDashboardDataAction(): Promise<AccountDashboardData> {
  return getAccountDashboardData();
}

export interface AddressFormState {
  error?: string;
}

export async function addAddressAction(
  _prevState: AddressFormState,
  formData: FormData,
): Promise<AddressFormState> {
  const type = String(formData.get("type") ?? "");
  const city = String(formData.get("city") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));

  if (!city || !location) {
    return { error: locale === "ru" ? "Заполните все поля нового адреса." : "Заповни всі поля нової адреси." };
  }

  const { error } = await addDeliveryAddress({ type, city, location });

  if (error) return { error: localizedError(error, locale, "Не вдалося зберегти адресу.", "Не удалось сохранить адрес.") };

  revalidatePath("/account");

  return {};
}

export interface ProfileFormState {
  error?: string;
}

export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const customerId = String(formData.get("customerId") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));

  if (!customerId || !email) {
    return { error: locale === "ru" ? "Заполните обязательные поля." : "Заповни обов'язкові поля." };
  }

  const { error } = await updateCustomerProfile({ customerId, firstName, lastName, displayName, email });

  if (error) return { error: localizedError(error, locale, "Не вдалося зберегти зміни.", "Не удалось сохранить изменения.") };

  revalidatePath("/account");

  return {};
}

export async function uploadAvatarAction(formData: FormData): Promise<{ avatarUrl?: string; error?: string }> {
  const file = formData.get("avatar");
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));

  if (!(file instanceof File) || file.size === 0) {
    return { error: locale === "ru" ? "Выберите изображение." : "Обери зображення." };
  }

  const result = await uploadAccountAvatar(file);

  if (result.avatarUrl !== undefined) {
    revalidatePath("/account");
  }

  return result.error ? { error: localizedError(result.error, locale, "Не вдалося завантажити зображення.", "Не удалось загрузить изображение.") } : result;
}

export async function removeAvatarAction(): Promise<void> {
  await removeAccountAvatar();
  revalidatePath("/account");
}

export async function toggleNotificationAction(
  productId: number,
  locale: Locale = "uk",
): Promise<{ active?: boolean; notificationProductIds?: number[]; error?: string }> {
  const result = await toggleStockNotification(productId);
  revalidatePath("/account");

  return result.error ? { error: localizedError(result.error, locale, "Не вдалося оновити сповіщення.", "Не удалось обновить уведомление.") } : result;
}

export async function orderAgainAction(lineItems: OrderLineItem[]): Promise<void> {
  for (const item of lineItems) {
    await addToCart(item.productId, item.quantity);
  }
}
