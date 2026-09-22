const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "if-modified-since",
  "if-none-match",
  "range",
] as const;

const FORWARDED_RESPONSE_HEADERS = [
  "accept-ranges",
  "content-disposition",
  "content-length",
  "content-range",
  "content-type",
  "etag",
  "last-modified",
] as const;

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type MediaRouteContext = {
  params: Promise<{ path: string[] }>;
};

function cacheControl(path: string[]): string {
  if (path[0] === "uploads") {
    return "public, max-age=2592000, stale-while-revalidate=86400";
  }

  if (path[0] === "themes") {
    return "public, max-age=604800, stale-while-revalidate=86400";
  }

  return "public, max-age=86400, stale-while-revalidate=3600";
}

function safePath(path: string[]): string[] | null {
  if (
    path.length === 0 ||
    path.some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    return null;
  }

  return path;
}

function upstreamUrl(path: string[]): URL {
  const encodedPath = path.map(encodeURIComponent).join("/");
  return new URL(`/wp-content/${encodedPath}`, WORDPRESS_URL);
}

async function proxyMedia(
  request: Request,
  context: MediaRouteContext,
  method: "GET" | "HEAD",
): Promise<Response> {
  const params = await context.params;
  const path = safePath(params.path);

  if (!path) {
    return new Response("Invalid media path.", { status: 400 });
  }

  const requestHeaders = new Headers();

  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) requestHeaders.set(name, value);
  }

  const upstream = await fetch(upstreamUrl(path), {
    method,
    headers: requestHeaders,
    cache: "no-store",
    redirect: "follow",
  });
  const responseHeaders = new Headers({
    "Cache-Control": cacheControl(path),
    "X-Content-Type-Options": "nosniff",
  });

  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  return new Response(method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export function GET(request: Request, context: MediaRouteContext): Promise<Response> {
  return proxyMedia(request, context, "GET");
}

export function HEAD(request: Request, context: MediaRouteContext): Promise<Response> {
  return proxyMedia(request, context, "HEAD");
}
