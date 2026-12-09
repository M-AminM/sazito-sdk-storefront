import { SazitoCheckout } from "@sazito/checkout/next/server";

const domain = process.env.SAZITO_STORE_DOMAIN?.trim();
const configuredOrigin = process.env.SAZITO_CHECKOUT_ORIGIN?.trim();
const checkoutOrigin = configuredOrigin ? new URL(configuredOrigin) : null;
const handlers = domain ? SazitoCheckout({
  domain,
  apiKey: process.env.SAZITO_API_KEY?.trim() || undefined,
  checkoutPath: "/checkout",
}).handlers : null;

function unavailable() {
  return new Response("تسویه‌حساب در دسترس نیست.", {
    status: 503,
    headers: { "Cache-Control": "no-store" },
  });
}

function callbackRequest(request: Request) {
  if (!checkoutOrigin) return request;
  // The result is stored in this origin's sessionStorage by the SDK's callback page.
  const incoming = new URL(request.url);
  const url = new URL(checkoutOrigin.origin);
  url.pathname = incoming.pathname;
  url.search = incoming.search;
  return new Request(url, request);
}

export function GET(request: Request) {
  return handlers ? handlers.GET(callbackRequest(request)) : unavailable();
}

export function POST(request: Request) {
  return handlers ? handlers.POST(callbackRequest(request)) : unavailable();
}
