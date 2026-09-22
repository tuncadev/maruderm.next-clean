"use server";

import { redirect } from "next/navigation";
import { loginUser, logoutUser, registerUser } from "@/lib/auth";
import { normalizeLocale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

export interface AuthFormState {
  error?: string;
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));

  if (!identifier || !password) {
    return { error: locale === "ru" ? "Заполните все поля." : "Заповніть усі поля." };
  }

  const { error } = await loginUser({ identifier, password }, locale);

  if (error) return { error };

  redirect(localizePathname("/account", locale));
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));

  if (!email || !password) {
    return { error: locale === "ru" ? "Заполните email и пароль." : "Заповніть email і пароль." };
  }

  const { error } = await registerUser({ email, password, firstName, lastName }, locale);

  if (error) return { error };

  redirect(localizePathname("/account", locale));
}

export async function logoutAction(formData: FormData): Promise<void> {
  const locale = normalizeLocale(String(formData.get("locale") ?? "uk"));
  await logoutUser();
  redirect(localizePathname("/", locale));
}
