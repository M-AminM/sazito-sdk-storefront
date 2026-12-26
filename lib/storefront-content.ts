import "server-only";

import type { CMSPage, MenuItem, RequestOptions } from "@sazito/client-sdk";
import { localProductHref } from "./product-links";
import { createStorefrontClient } from "./sazito-client";

export const contentRequest = { timeout: 5000, retries: 0, cache: false } satisfies RequestOptions;

export function storefrontPath(segments: string[]) {
  return `/${segments.map(segment => {
    try {
      return encodeURIComponent(decodeURIComponent(segment));
    } catch {
      return encodeURIComponent(segment);
    }
  }).join("/")}`;
}

export function cmsTitle(page: CMSPage) {
  // Published CMS responses can use title even though the SDK type declares name.
  const title = "title" in page && typeof page.title === "string" ? page.title.trim() : "";
  return title || page.name?.trim();
}

export function getStoreOrigin() {
  const domain = process.env.SAZITO_STORE_DOMAIN?.trim();
  return domain ? `https://${domain}` : undefined;
}

export function webUrl(value?: string, base?: string) {
  if (!value?.trim()) return;
  try {
    const url = new URL(value, base);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url;
  } catch {
    return;
  }
}

export function storefrontHref(value: string, base?: string) {
  const target = value.trim();
  if (target.startsWith("#")) return target;
  if (/^(mailto|tel):[^\s]+$/i.test(target)) return target;
  const storeOrigin = getStoreOrigin() ?? "https://store.invalid";
  const url = webUrl(target, base ?? storeOrigin);
  if (!url) return;
  if (url.hostname !== webUrl(storeOrigin)?.hostname) return url.href;
  // A double slash at the start of a URL would send the browser to another host.
  const path = url.pathname.replace(/^\/+/, "/");
  if (path.startsWith("/product/")) {
    return localProductHref(path, { search: url.search, hash: url.hash || undefined });
  }
  const hash = url.hash || (path.startsWith("/products/") ? "#top" : "");
  return `${path}${url.search}${hash}`;
}

export async function getStoreMenu(client = createStorefrontClient()): Promise<MenuItem[]> {
  const identifier = process.env.SAZITO_HEADER_MENU_IDENTIFIER?.trim() || undefined;
  const result = await client?.menu.getHeaderMenu(identifier, contentRequest).catch(() => undefined);
  return normalizeMenu(result?.data ?? []);

  function normalizeMenu(items: MenuItem[]): MenuItem[] {
    return items.flatMap(item => {
      const url = storefrontHref(item.url);
      const children = normalizeMenu(item.children);
      if (url && (/^\/blog(?:[/?#]|$)/.test(url) || /^\/offers(?:[?#]|\/?$)/.test(url))) return children;
      const name = item.name.trim();
      return name && ((url && url !== "#") || children.length)
        ? [{ name, url: url === "#" ? "" : url ?? "", children }]
        : [];
    });
  }
}
