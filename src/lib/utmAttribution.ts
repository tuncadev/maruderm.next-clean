const FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_content"] as const;
type UtmField = (typeof FIELDS)[number];
export type UtmAttribution = Partial<Record<UtmField, string>>;

export function cleanUtm(input: unknown): UtmAttribution | undefined {
  if (!input || typeof input !== "object") return undefined;
  const values = input as Record<string, unknown>;
  const result: UtmAttribution = {};
  for (const field of FIELDS) {
    const value = values[field];
    if (typeof value !== "string" || value.length > 320) continue;
    const trimmed = value.trim();
    const pattern = field === "utm_campaign"
      ? /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._,:|+()&-]{0,159}$/u
      : /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
    if (pattern.test(trimmed)) result[field] = trimmed;
  }
  return Object.keys(result).length ? result : undefined;
}

export function readUtm(search: string): UtmAttribution | undefined {
  const params = new URLSearchParams(search);
  return cleanUtm(Object.fromEntries(FIELDS.map((field) => [field, params.get(field)])));
}
