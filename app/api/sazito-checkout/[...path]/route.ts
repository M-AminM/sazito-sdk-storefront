const upstream = "https://sdk.sazito.com";

const checkoutRoutes = {
  GET: [
    /^\/api\/v2\/(?:general\/info|regions|carts\/0|shipping_methods)$/,
    /^\/api\/v2\/shipping_addresses(?:\/\d+)?$/,
    /^\/api\/v2\/invoices\/\d+\/applicable_shipping_methods$/,
  ],
  POST: [
    /^\/api\/v2\/(?:carts|invoices|shipping_addresses|payments(?:\/list)?)$/,
    /^\/api\/v2\/carts\/0\/(?:add_products_to_cart|update_products_in_cart|remove_products_from_cart)$/,
    /^\/api\/v2\/invoices\/\d+\/(?:refresh|add_shipping_address|add_shipping_method|add_discount_code)$/,
    /^\/api\/v2\/payments\/\d+\/process_payment_step$/,
    /^\/api\/v1\/pinch\/order$/,
  ],
};

const noCache = { "Cache-Control": "no-store" };

async function forward(request: Request, { params }: RouteContext<"/api/sazito-checkout/[...path]">) {
  const method = request.method;
  const { path } = await params;
  const pathname = `/${path.join("/")}`;
  if ((method !== "GET" && method !== "POST") || !checkoutRoutes[method].some(route => route.test(pathname))) {
    return Response.json({ message: "Unknown checkout endpoint" }, { status: 404, headers: noCache });
  }

  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  const browserSite = request.headers.get("sec-fetch-site");
  if (browserSite ? !["same-origin", "none"].includes(browserSite) : origin && origin !== requestUrl.origin) {
    return Response.json({ message: "Invalid checkout origin" }, { status: 403, headers: noCache });
  }

  const domain = process.env.SAZITO_STORE_DOMAIN?.trim();
  if (!domain) {
    return Response.json({ message: "Checkout is unavailable" }, { status: 503, headers: noCache });
  }

  const url = new URL(upstream);
  url.pathname = pathname;
  url.search = requestUrl.search;
  const headers = new Headers({ "x-domain": domain });
  const apiKey = process.env.SAZITO_API_KEY?.trim();
  if (apiKey) headers.set("Sazito-API-Key", apiKey);
  for (const name of ["authorization", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const init = {
      method,
      headers,
      body: method === "POST" ? request.body : undefined,
      duplex: "half",
      redirect: "error" as const,
      cache: "no-store" as const,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
    };
    const result = await fetch(url, init);
    const responseHeaders = new Headers(noCache);
    const contentType = result.headers.get("content-type");
    if (contentType?.includes("json") || contentType?.startsWith("text/plain")) {
      responseHeaders.set("Content-Type", contentType);
      return new Response(result.body, { status: result.status, headers: responseHeaders });
    }
    await result.body?.cancel();
    if (result.status === 204 || result.status === 205) return new Response(null, { status: result.status, headers: responseHeaders });
    return Response.json({ message: "Unexpected Sazito response" }, {
      status: result.ok ? 502 : result.status, headers: noCache,
    });
  } catch {
    return Response.json({ message: "Could not reach Sazito checkout" }, { status: 502, headers: noCache });
  }
}

export const GET = forward;
export const POST = forward;
