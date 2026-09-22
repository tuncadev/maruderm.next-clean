import { cookies } from "next/headers";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const SECRET = process.env.SESSION_SECRET;

if (!SECRET || SECRET.length !== 64) {
  throw new Error("SESSION_SECRET must be set in .env.local as a 64-character hex string.");
}

const KEY = Buffer.from(SECRET, "hex");
const COOKIE_NAME = "maruderm_session";

export interface SessionData {
  userId: number;
  username: string;
  appPassword: string;
  appPasswordUuid: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
}

function encrypt(payload: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", KEY, iv);
  const encrypted = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}

function decrypt(token: string): string | null {
  try {
    const buffer = Buffer.from(token, "base64url");
    const iv = buffer.subarray(0, 12);
    const authTag = buffer.subarray(12, 28);
    const encrypted = buffer.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", KEY, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const json = decrypt(token);

  if (!json) return null;

  try {
    return JSON.parse(json) as SessionData;
  } catch {
    return null;
  }
}

export async function setSession(data: SessionData): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encrypt(JSON.stringify(data)), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();

  try {
    store.delete(COOKIE_NAME);
  } catch {
    // Some callers detect a zombie session (revoked Application Password)
    // while rendering a plain Server Component, where Next.js forbids
    // writing cookies. The stale cookie just won't get cleared until the
    // next mutation (login, logout, etc.) -- better than crashing the page.
  }
}

export function basicAuthHeader(session: SessionData): string {
  return "Basic " + Buffer.from(`${session.username}:${session.appPassword}`).toString("base64");
}
