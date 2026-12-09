import "server-only";

import { createSazitoClient } from "@sazito/client-sdk";

export function createStorefrontClient() {
  const domain = process.env.SAZITO_STORE_DOMAIN?.trim();

  if (!domain) {
    return null;
  }

  return createSazitoClient({
    domain,
    apiKey: process.env.SAZITO_API_KEY?.trim() || undefined,
  });
}
