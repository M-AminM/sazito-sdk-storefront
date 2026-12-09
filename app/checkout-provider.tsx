"use client";

import { createSazitoClient, type SazitoClient } from "@sazito/client-sdk";
import { SazitoProvider, useSazitoClient } from "@sazito/checkout/react";
import { useState, type ReactNode } from "react";

const fetchCheckout: typeof fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== "https://sdk.sazito.com") {
    throw new Error("Unexpected Sazito checkout host");
  }
  const path = `/api/sazito-checkout${url.pathname}${url.search}`;
  return fetch(input instanceof Request ? new Request(new URL(path, window.location.origin), input) : path, init);
};

export function CheckoutProvider({ domain, children }: { domain?: string; children: ReactNode }) {
  const [client] = useState(() => domain ? createSazitoClient({ domain, customFetchApi: fetchCheckout }) : null);
  return client ? <SazitoProvider client={client}>{children}</SazitoProvider> : children;
}

export function useCheckoutClient() {
  return useSazitoClient() as SazitoClient | undefined;
}
