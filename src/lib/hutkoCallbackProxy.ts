const WORDPRESS_URL = process.env.WORDPRESS_URL;
const HUTKO_CALLBACK_PATH = "/wc-api/wc_gateway_oplata_card/";

export class HutkoCallbackProxy {
  async forward(request: Request): Promise<Response> {
    if (!WORDPRESS_URL) {
      return Response.json({ error: "Payment callback is unavailable." }, { status: 503 });
    }

    const target = new URL(HUTKO_CALLBACK_PATH, WORDPRESS_URL);
    const contentType = request.headers.get("content-type");
    const response = await fetch(target, {
      method: "POST",
      headers: contentType ? { "content-type": contentType } : undefined,
      body: await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
    });

    return new Response(response.body, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }
}
