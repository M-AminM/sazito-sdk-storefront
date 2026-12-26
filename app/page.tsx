import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCatalogCategories } from "@/features/catalog/catalog-server";
import { Shop } from "@/features/catalog/shop";
import { createStorefrontClient } from "@/lib/sazito-client";
import { getStoreMenu, webUrl } from "@/lib/storefront-content";
import { toCatalogProduct } from "@/features/catalog/product";

export default function Home({ searchParams }: PageProps<"/">) {
  return <Suspense fallback={<Shop products={[]} loading />}><StorefrontContent searchParams={searchParams} /></Suspense>;
}

async function StorefrontContent({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  await io();
  const params = await searchParams;
  if (params.wish === "1") redirect("/favorites");
  const initial = { group: params.group, query: params.q, tool: params.tool, search: params.search };
  const viewKey = JSON.stringify(initial);
  const newsletterUrl = webUrl(process.env.STOREFRONT_NEWSLETTER_URL ?? process.env.FORGELINE_NEWSLETTER_URL)?.href;
  const sazito = createStorefrontClient();
  if (!sazito) return <Shop key={viewKey} initial={initial} newsletterUrl={newsletterUrl} products={[]} error="اتصال به فروشگاه تنظیم نشده است. لطفاً دامنه فروشگاه سازیتو را در تنظیمات پروژه وارد کنید." />;
  const request = { timeout: 8000, retries: 0, cache: false as const };
  const [response, menu, categories] = await Promise.all([
    Promise.all([
      sazito.products.list({ page: 1, pageSize: 100, sort: "newest" }, request),
      sazito.general.getInfo(request),
    ]).catch(() => null),
    getStoreMenu(sazito),
    getCatalogCategories(sazito),
  ]);
  if (!response) return <Shop key={viewKey} initial={initial} newsletterUrl={newsletterUrl} menu={menu} products={[]} error="ارتباط با فروشگاه برقرار نشد. لطفاً دوباره تلاش کنید." />;
  const [result, info] = response;
  const domain = process.env.SAZITO_STORE_DOMAIN?.trim();
  const storeUrl = webUrl(info.data?.shop?.domain?.url)?.href ?? webUrl(`https://${domain}`)?.href;
  return <Shop
    key={viewKey}
    initial={initial}
    newsletterUrl={newsletterUrl}
    menu={menu}
    categories={categories}
    storeUrl={storeUrl}
    products={result.data?.items.filter(p => p.enabled).map(p => toCatalogProduct(p, storeUrl)) ?? []}
    total={result.data?.total}
    quickAdd={info.data?.settings?.checkout?.quickAddToCart !== false}
    error={result.error ? "در حال حاضر دریافت محصولات ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید." : undefined}
  />;
}
