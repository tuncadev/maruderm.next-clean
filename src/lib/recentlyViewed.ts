const STORAGE_KEY = "maruderm-recently-viewed";
const MAX_ENTRIES = 8;

export function readRecentlyViewed(): number[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "number") : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(productId: number): void {
  try {
    const current = readRecentlyViewed().filter((id) => id !== productId);
    const next = [productId, ...current].slice(0, MAX_ENTRIES);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (private browsing, quota, etc.).
  }
}
