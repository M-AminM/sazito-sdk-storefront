import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/storefront/product-media";
import { Skeleton } from "@/components/ui/skeleton";
import { readProductReviews, type ProductReviewsPage } from "@/features/reviews/review-data";
import { ProductReviews } from "@/features/reviews/product-reviews";
import { ReviewTotal, Stars } from "@/features/reviews/review-rating";
import type { Product } from "@sazito/client-sdk";
import { getStoreOrigin, webUrl } from "@/lib/storefront-content";
import { createStorefrontClient } from "@/lib/sazito-client";
import { attributeValue, orderLimits, variantLabel } from "@/features/catalog/product";
import { ProductDetails, type DetailProduct, type DetailVariant } from "@/features/products/product-details";

const options = { timeout: 8000, retries: 0, cache: false as const };

export default async function ProductPage({ params }: PageProps<"/products/[...path]">) {
  await io();
  const { path: segments } = await params;
  if (segments[0] === "gymshark" && segments.length !== 2) notFound();
  const path = segments[0] === "gymshark" ? ["product", segments[1]] : segments;
  const client = createStorefrontClient();
  const response = await client?.products.get(`/${path.map(encodeURIComponent).join("/")}`, options).catch(() => null);
  if (response?.error?.status === 404 || (response?.data && !response.data.enabled)) notFound();
  const source = response?.data;
  if (!source) return <div className="shell detail-error"><span className="eyebrow">جزئیات محصول</span><h1>دریافت اطلاعات محصول ممکن نشد</h1><p>{client ? "لطفاً کمی بعد دوباره تلاش کنید." : "اتصال به فروشگاه سازیتو تنظیم نشده است."}</p><Link className="primary-button" href="/"><Icon name="arrow-back" size={18} />بازگشت به فروشگاه</Link></div>;
  const base = getStoreOrigin();
  const features = source.taxonomy?.features.map(f => ({ name: f.label, value: f.value })) ?? [];
  const descriptionAttribute = source.attributes?.find(a => a.name.toLowerCase() === "description");
  const description = plainDescription(descriptionAttribute ? attributeValue(descriptionAttribute) : "");
  const product: DetailProduct = {
    id: source.id, name: source.name, category: source.categories?.at(-1)?.name,
    images: (source.images ?? []).flatMap(image => {
      const src = webUrl(image.url, base)?.href;
      return src ? [{ src, alt: image.alt }] : [];
    }),
    href: webUrl(source.url, base)?.href, description, features,
    variants: liveVariants(source),
  };
  const productId = product.id;
  const reviews = client && productId && Number.isSafeInteger(productId) && productId > 0
    ? readProductReviews(client, productId)
    : undefined;

  return <ProductDetails key={path.join("/")} product={product} storeUrl={webUrl(base)?.href}
    reviewSummary={reviews && <Suspense fallback={null}><RatingSummary reviews={reviews} /></Suspense>}
    reviews={reviews && productId && <Suspense fallback={<ReviewsLoading />}>
      <Reviews productId={productId} reviews={reviews} />
    </Suspense>}
  />;
}

async function RatingSummary({ reviews }: { reviews: Promise<ProductReviewsPage | null> }) {
  const data = await reviews;
  if (!data || data.total === 0) return null;
  return <a className="product-rating product-rating-link" href="#product-reviews">
    <Stars rate={data.average} /><ReviewTotal average={data.average} total={data.total} />
  </a>;
}

async function Reviews({ productId, reviews }: { productId: number; reviews: Promise<ProductReviewsPage | null> }) {
  return <ProductReviews productId={productId} initial={await reviews} />;
}

function ReviewsLoading() {
  return <section className="product-reviews" id="product-reviews" aria-labelledby="product-reviews-title">
    <h2 id="product-reviews-title">دیدگاه خریداران</h2>
    <p className="sr-only" role="status">در حال دریافت دیدگاه‌ها…</p>
    <Skeleton className="mt-4 h-20 w-full" aria-hidden="true" />
  </section>;
}

function liveVariants(product: Product): DetailVariant[] {
  return (product.variants ?? []).filter(variant => variant.enabled).map((variant, index) => {
    const { minimum, maximum, available } = orderLimits(variant);
    const requiresStorePage = product.dynamicFormId || product.eventEntityId || variant.dynamicFormId;
    const attributes = variant.attributes ?? [];
    const color = attributes.find(attribute => /^(رنگ|color|colour)$/i.test(attribute.name.trim()));
    const size = attributes.find(attribute => /^(سایز|اندازه|size)$/i.test(attribute.name.trim()));
    const swatch = color && typeof color.value !== "string" ? color.value.extra : undefined;
    const options = (color || size) && attributes.length === Number(Boolean(color)) + Number(Boolean(size))
      ? {
        color: color ? attributeValue(color).trim() || undefined : undefined,
        size: size ? attributeValue(size).trim() || undefined : undefined,
        swatch: swatch && /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(swatch) ? swatch : undefined,
      } : undefined;
    return {
      id: variant.id,
      label: variantLabel(variant, index),
      price: Number.isFinite(variant.price) ? variant.price : undefined,
      originalPrice: variant.originalPrice,
      available,
      sku: variant.sku,
      imageIndex: product.images?.findIndex(image => image.id === variant.imageId),
      options,
      checkout: requiresStorePage ? undefined : { minimum, maximum },
    };
  });
}

function plainDescription(html: string) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(p|div|li|h[1-6])>|<br\s*\/?\s*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, entity: string) => ({ nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[entity] || "")
    .trim();
}
