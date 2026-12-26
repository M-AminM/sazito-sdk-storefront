"use client";

import { useEffect, useState } from "react";
import type { CatalogPage, CatalogQuery } from "./catalog-query";

export function useCatalog(query: CatalogQuery | undefined) {
  const request = query && JSON.stringify(query);
  const delay = query?.query ? 280 : 0;
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{ key: string; attempt: number; data?: CatalogPage; error?: string }>();

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/catalog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: request,
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Catalog request failed");
        const data: CatalogPage = await res.json();
        if (!controller.signal.aborted) setResponse({ key: request, attempt, data });
      } catch {
        if (!controller.signal.aborted) setResponse({ key: request, attempt, error: "دریافت محصولات ممکن نشد. دوباره تلاش کنید." });
      }
    }, delay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [request, delay, attempt]);

  const current = request && response?.key === request && response.attempt === attempt ? response : undefined;
  return { data: current?.data, error: current?.error, pending: Boolean(request && !current), retry: () => setAttempt(current => current + 1) };
}
