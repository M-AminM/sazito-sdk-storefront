"use client";

import { createSazitoClient, type SazitoClient } from "@sazito/client-sdk";
import { SazitoProvider, useSazitoClient } from "@sazito/checkout/react";
import { usePathname } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const fetchCheckout: typeof fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== "https://sdk.sazito.com") {
    throw new Error("Unexpected Sazito checkout host");
  }
  const path = `/api/sazito-checkout${url.pathname}${url.search}`;
  return fetch(input instanceof Request ? new Request(new URL(path, window.location.origin), input) : path, init);
};

export type CartSelection = { id: number; quantity: number };
type CartResult = { added: number; error?: string };
type CartState = { count: number; canAdd: boolean; addItems: (items: CartSelection[]) => Promise<CartResult> };
const unavailable = "سبد خرید در دسترس نیست.";
const CartContext = createContext<CartState>({
  count: 0,
  canAdd: false,
  addItems: async () => ({ added: 0, error: unavailable }),
});

export function CheckoutProvider({ domain, children }: { domain?: string; children: ReactNode }) {
  const [client] = useState(() => domain ? createSazitoClient({ domain, customFetchApi: fetchCheckout }) : null);
  const [count, setCount] = useState(0);
  const queue = useRef(Promise.resolve());
  const revision = useRef(0);
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    if (!client || !pathname) return;
    const cartClient = client;
    let active = true;
    function refresh() {
      const current = ++revision.current;
      void queue.current.then(async () => {
        const cart = cartClient.getCredentialsManager().getCartCredentials()
          ? await cartClient.cart.get({ retries: 0 }).catch(() => null) : undefined;
        if (active && current === revision.current && (cart?.data || cart === undefined)) {
          setCount(cart?.data?.items.reduce((total, item) => total + item.quantity, 0) ?? 0);
        }
      });
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, [client, pathname]);

  async function addItems(items: CartSelection[]): Promise<CartResult> {
    if (!client) return { added: 0, error: unavailable };
    const operation = queue.current.then(async () => {
      ++revision.current;
      let added = 0;
      for (const item of items) {
        const response = await client.cart.addItemWithAttributes(item.id, item.quantity, undefined, { retries: 0 }).catch(() => null);
        if (!response?.data || !client.getCredentialsManager().getCartCredentials()) {
          return { added, error: response?.error?.status === 422
            ? "این تعداد برای مدل انتخاب‌شده قابل خرید نیست."
            : "افزودن به سبد انجام نشد. دوباره تلاش کنید." };
        }
        added++;
        setCount(response.data.items.reduce((total, line) => total + line.quantity, 0));
      }
      return { added };
    });
    queue.current = operation.then(() => undefined, () => undefined);
    return operation;
  }

  const content = <CartContext.Provider value={{ count, canAdd: Boolean(client), addItems }}>
    <Suspense fallback={null}><CartNavigation onNavigate={setPathname} /></Suspense>
    {children}
  </CartContext.Provider>;
  return client ? <SazitoProvider client={client}>{content}</SazitoProvider> : content;
}

function CartNavigation({ onNavigate }: { onNavigate: (path: string) => void }) {
  const pathname = usePathname();
  useEffect(() => onNavigate(pathname), [pathname, onNavigate]);
  return null;
}

export function useCart() {
  return useContext(CartContext);
}

export function useCheckoutClient() {
  return useSazitoClient() as SazitoClient | undefined;
}
