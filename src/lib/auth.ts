import { clearSession, getSession, setSession, type SessionData } from "@/lib/session";
import type { Locale } from "@/i18n/config";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  displayName: string;
  firstName: string;
  lastName: string;
}

interface AuthResponse {
  success?: boolean;
  error?: string;
  user?: AuthUser;
  credentials?: { username: string; appPassword: string; uuid: string };
}

async function callAuthEndpoint(path: string, body: Record<string, unknown>, locale: Locale): Promise<AuthResponse> {
  const res = await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = (await res.json()) as AuthResponse;

  if (!res.ok || !data.success) {
    return { error: data.error ?? (locale === "ru" ? "Что-то пошло не так. Попробуйте еще раз." : "Щось пішло не так. Спробуйте ще раз.") };
  }

  return data;
}

async function establishSession(data: AuthResponse): Promise<AuthUser | null> {
  if (!data.user || !data.credentials) return null;

  const session: SessionData = {
    userId: data.user.id,
    username: data.credentials.username,
    appPassword: data.credentials.appPassword,
    appPasswordUuid: data.credentials.uuid,
    email: data.user.email,
    displayName: data.user.displayName,
    firstName: data.user.firstName,
    lastName: data.user.lastName,
  };

  await setSession(session);

  return data.user;
}

export async function registerUser(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}, locale: Locale = "uk"): Promise<{ user?: AuthUser; error?: string }> {
  const data = await callAuthEndpoint("register", input, locale);

  if (data.error) return { error: data.error };

  const user = await establishSession(data);

  return user ? { user } : { error: locale === "ru" ? "Не удалось создать сессию." : "Не вдалося створити сесію." };
}

export async function loginUser(input: {
  identifier: string;
  password: string;
}, locale: Locale = "uk"): Promise<{ user?: AuthUser; error?: string }> {
  const data = await callAuthEndpoint("login", input, locale);

  if (data.error) return { error: data.error };

  const user = await establishSession(data);

  return user ? { user } : { error: locale === "ru" ? "Не удалось создать сессию." : "Не вдалося створити сесію." };
}

export async function logoutUser(): Promise<void> {
  const session = await getSession();

  if (session) {
    try {
      await fetch(`${WORDPRESS_URL}/wp-json/maruderm/v1/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:
            "Basic " + Buffer.from(`${session.username}:${session.appPassword}`).toString("base64"),
        },
        body: JSON.stringify({ uuid: session.appPasswordUuid }),
        cache: "no-store",
      });
    } catch {
      // Best-effort revoke; clearing the local session is what actually logs the browser out.
    }
  }

  await clearSession();
}

export async function getCurrentUser(): Promise<SessionData | null> {
  return getSession();
}
