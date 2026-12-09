import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "../../ui";
import type { Product, ProductAttribute } from "@sazito/client-sdk";
import { getStoreMenu } from "../../lib/storefront-content";
import { createStorefrontClient } from "../../lib/sazito-client";
import { ProductDetails, type DetailProduct, type DetailVariant } from "../../product-details";

const options = { timeout: 8000, retries: 0, cache: false as const };

export default function ProductPage({ params }: { params: Promise<{ path: string[] }> }) {
  return <Suspense fallback={<div className="shell detail-loading" role="status"><div className="skeleton" /><p>در حال آماده‌کردن جزئیات محصول…</p></div>}><ProductContent params={params} /></Suspense>;
}

async function ProductContent({ params }: { params: Promise<{ path: string[] }> }) {
  await io();
  const { path: segments } = await params;
  if (segments[0] === "gymshark" && segments.length !== 2) notFound();
  const path = segments[0] === "gymshark" ? ["product", segments[1]] : segments;
  const client = createStorefrontClient();
  const [response, menu] = await Promise.all([
    client ? Promise.all([
      client.products.get(`/${path.map(encodeURIComponent).join("/")}`, options),
      client.general.getInfo(options),
    ]).catch(() => null) : null,
    getStoreMenu(client),
  ]);
  if (response?.[0].error?.status === 404 || (response?.[0].data && !response[0].data.enabled)) notFound();
  const source = response?.[0].data;
  if (!source) return <div className="shell detail-error"><span className="eyebrow">جزئیات محصول</span><h1>دریافت اطلاعات محصول ممکن نشد</h1><p>{client ? "لطفاً کمی بعد دوباره تلاش کنید." : "اتصال به فروشگاه سازیتو تنظیم نشده است."}</p><Link className="primary-button" href="/"><Icon name="arrow-back" size={18} />بازگشت به فروشگاه</Link></div>;
  const storeName = response?.[1].data?.shop?.name;
  const base = `https://${process.env.SAZITO_STORE_DOMAIN?.trim()}`;
  const features = source.taxonomy?.features.map(f => ({ name: f.label, value: f.value })) ?? [];
  const descriptionAttribute = source.attributes?.find(a => a.name.toLowerCase() === "description");
  const description = plainDescription(descriptionAttribute ? attributeValue(descriptionAttribute) : "");
  const product: DetailProduct = {
    name: source.name, category: source.categories?.at(-1)?.name,
    images: (source.images ?? []).flatMap(image => {
      const src = webUrl(image.url, base);
      return src ? [{ src, alt: image.alt }] : [];
    }),
    href: webUrl(source.url, base), description, features,
    variants: liveVariants(source),
  };
  return <ProductDetails key={path.join("/")} product={product} storeName={storeName} menu={menu} />;
}

function liveVariants(product: Product): DetailVariant[] {
  return (product.variants ?? []).filter(variant => variant.enabled).map((variant, index) => {
    const minimum = Math.max(1, variant.minOrderQuantity || 1);
    const limits = [variant.hasMaxOrder ? variant.maxOrderQuantity : undefined, variant.isStockManaged ? variant.stockQuantity : undefined]
      .filter((limit): limit is number => typeof limit === "number" && Number.isFinite(limit));
    const maximum = limits.length ? Math.min(...limits) : undefined;
    const requiresStorePage = product.dynamicFormId || product.eventEntityId || variant.dynamicFormId;
    return {
      id: variant.id,
      label: variant.attributes?.map(attribute => `${attribute.name}: ${attributeValue(attribute)}`).join(" / ") || `مدل ${new Intl.NumberFormat("fa-IR").format(index + 1)}`,
      price: Number.isFinite(variant.price) ? variant.price : undefined,
      originalPrice: variant.originalPrice,
      available: maximum === undefined || maximum >= minimum,
      sku: variant.sku,
      imageIndex: product.images?.findIndex(image => image.id === variant.imageId),
      checkout: requiresStorePage ? undefined : { minimum, maximum },
    };
  });
}

function attributeValue(attribute: ProductAttribute) {
  return typeof attribute.value === "string" ? attribute.value : attribute.value.value;
}
function webUrl(value: string, base: string) {
  try { const url = new URL(value, base); if (["https:", "http:"].includes(url.protocol)) return url.href; } catch { return undefined; }
}
function plainDescription(html: string) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(p|div|li|h[1-6])>|<br\s*\/?\s*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, entity: string) => ({ nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[entity] || "")
    .trim();
}
