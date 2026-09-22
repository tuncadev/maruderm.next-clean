import { createHash } from "node:crypto";

const ENDPOINT = process.env.WORDPRESS_GRAPHQL_URL;
const CACHE_CONTRACT_VERSION = "opening-sale-v2";

if (!ENDPOINT) {
  throw new Error("WORDPRESS_GRAPHQL_URL is not set. Add it to .env.local.");
}

export class GraphQLRequestError extends Error {
  constructor(
    message: string,
    public readonly errors: unknown,
  ) {
    super(message);
    this.name = "GraphQLRequestError";
  }
}

export async function fetchGraphQL<TData>(
  query: string,
  variables?: Record<string, unknown>,
  headers?: Record<string, string>,
): Promise<TData> {
  // Next's fetch cache does not reliably key POST requests by body, so a
  // parameterized query (e.g. by product slug) can return another query's
  // cached response. Each caller's page.tsx already sets `export const
  // revalidate` for route-level ISR, which is keyed by the actual request
  // URL/params and doesn't have this problem, so the underlying fetch here
  // is always fresh.
  const res = await fetch(ENDPOINT as string, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new GraphQLRequestError(
      `WPGraphQL request failed with status ${res.status}`,
      await res.text(),
    );
  }

  const json = await res.json();

  if (json.errors) {
    throw new GraphQLRequestError("WPGraphQL returned errors", json.errors);
  }

  return json.data as TData;
}

export async function fetchCachedGraphQL<TData>(
  query: string,
  variables?: Record<string, unknown>,
  revalidate = 300,
): Promise<TData> {
  const body = JSON.stringify({ query, variables });
  const cacheKey = createHash("sha256")
    .update(`${CACHE_CONTRACT_VERSION}:${body}`)
    .digest("hex");
  const endpoint = new URL(ENDPOINT as string);

  // Include the request body digest in the URL so Next's Data Cache cannot
  // confuse separate GraphQL POST operations or variable combinations.
  endpoint.searchParams.set("next-cache-key", cacheKey);

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    next: { revalidate },
  });

  if (!res.ok) {
    throw new GraphQLRequestError(
      `WPGraphQL request failed with status ${res.status}`,
      await res.text(),
    );
  }

  const json = await res.json();

  if (json.errors) {
    throw new GraphQLRequestError("WPGraphQL returned errors", json.errors);
  }

  return json.data as TData;
}
