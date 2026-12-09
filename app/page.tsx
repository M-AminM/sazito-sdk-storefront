import { io } from "next/cache";
import { Suspense } from "react";
import type { ProductListItem } from "@sazito/client-sdk";
import { Shop, type CatalogProduct } from "./catalog";
import { createStorefrontClient } from "./lib/sazito-client";
import { getStoreMenu } from "./lib/storefront-content";
import { localProductHref } from "./lib/product-links";

export default function Home() {
  return <Suspense fallback={<Shop products={[]} loading />}><StorefrontContent /></Suspense>;
}

async function StorefrontContent() {
  await io();
  const sazito = createStorefrontClient();
  if (!sazito) return <Shop products={[]} error="اتصال به فروشگاه تنظیم نشده است. لطفاً دامنه فروشگاه سازیتو را در تنظیمات پروژه وارد کنید." />;
  const request = { timeout: 8000, retries: 0, cache: false as const };
  const [response, menu] = await Promise.all([
    Promise.all([
      sazito.products.list({ page: 1, pageSize: 100, sort: "newest" }, request),
      sazito.general.getInfo(request),
    ]).catch(() => null),
    getStoreMenu(sazito),
  ]);
  if (!response) return <Shop menu={menu} products={[]} error="ارتباط با فروشگاه برقرار نشد. لطفاً دوباره تلاش کنید." />;
  const [result, info] = response;
  const domain = process.env.SAZITO_STORE_DOMAIN?.trim();
  const storeUrl = resolveWebUrl(info.data?.shop?.domain?.url) ?? resolveWebUrl(`https://${domain}`);
  return <Shop
    menu={menu}
    name={info.data?.shop?.name?.trim() || undefined}
    storeUrl={storeUrl}
    products={result.data?.items.filter(p => p.enabled).map(p => toCatalogProduct(p, storeUrl)) ?? []}
    total={result.data?.total}
    error={result.error ? "در حال حاضر دریافت محصولات ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید." : undefined}
  />;
}

function toCatalogProduct(product: ProductListItem, storeUrl?: string): CatalogProduct {
  const variants = (product.variants ?? []).filter(v => v.enabled);
  const available = variants.filter(v => !v.isStockManaged || v.stockQuantity > 0);
  const priced = (available.length ? available : variants).filter(v => Number.isFinite(v.price));
  const lowest = priced.reduce<(typeof priced)[number] | undefined>((best, v) => !best || v.price < best.price ? v : best, undefined);
  const image = product.images?.[0];
  const src = resolveWebUrl(image?.url, storeUrl);
  return {
    id: product.id, name: product.name, href: localProductHref(product.url),
    image: src ? { src, alt: image?.alt } : undefined,
    price: lowest?.price, originalPrice: lowest?.originalPrice,
    varies: priced.some(v => v.price !== lowest?.price),
    soldOut: available.length === 0,
  };
}

function resolveWebUrl(value?: string, base?: string) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim(), base);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { return undefined; }
}
