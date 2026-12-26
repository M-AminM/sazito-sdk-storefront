import type { ProductAttribute, ProductListItem, ProductListVariant } from "@sazito/client-sdk";
import type { GarmentKind } from "@/components/storefront/garment";
import { localProductHref } from "@/lib/product-links";
import { webUrl } from "@/lib/storefront-content";

export type QuickVariant = { id: number; label: string; minimum: number; price: number };
export type CatalogProduct = {
  id: number;
  name: string;
  href?: string;
  image?: { src: string; alt?: string };
  price?: number;
  originalPrice?: number;
  varies: boolean;
  soldOut: boolean;
  searchText: string;
  audience?: "women" | "men";
  kind?: GarmentKind;
  color?: string;
  variants: QuickVariant[];
};

export function attributeValue(attribute: ProductAttribute) {
  return typeof attribute.value === "string" ? attribute.value : attribute.value.value;
}

export function variantLabel(variant: ProductListVariant, index: number) {
  return variant.attributes?.map(attribute => `${attribute.name}: ${attributeValue(attribute)}`).join(" / ") || `مدل ${number.format(index + 1)}`;
}

export function orderLimits(variant: ProductListVariant) {
  const minimum = Math.max(1, variant.minOrderQuantity || 1);
  const limits = [
    variant.hasMaxOrder ? variant.maxOrderQuantity : undefined,
    variant.isStockManaged ? variant.stockQuantity : undefined,
  ].filter((limit): limit is number => typeof limit === "number" && Number.isFinite(limit));
  const maximum = limits.length ? Math.min(...limits) : undefined;
  return { minimum, maximum, available: maximum === undefined || maximum >= minimum };
}

const number = new Intl.NumberFormat("fa-IR");
const kinds: [GarmentKind, RegExp][] = [
  ["bra", /نیم[‌ ]?تنه|\bbra\b/iu],
  ["leggings", /لگینگ|(?:^|\s)لگ(?:\s|$)|leggings/iu],
  ["joggers", /جاگر|شلوار(?!ک)|joggers/iu],
  ["shorts", /شلوارک|شورت|shorts/iu],
  ["hoodie", /هودی|سویشرت|hoodie|sweatshirt/iu],
  ["jacket", /کاپشن|ژاکت|گرمکن|jacket/iu],
  ["tee", /تی[‌ -]?شرت|تیشرت|تاپ|t[ -]?shirt|\btank\b/iu],
  ["cap", /کلاه|\bcap\b|beanie/iu],
  ["bag", /ساک|کیف|\bbag\b/iu],
];

export function productKindsIn(text: string) {
  return kinds.filter(([, pattern]) => pattern.test(text)).map(([kind]) => kind);
}

export function toCatalogProduct(product: ProductListItem, storeUrl?: string): CatalogProduct {
  const variants = (product.variants ?? []).filter(variant => variant.enabled);
  const available = variants.filter(variant => orderLimits(variant).available);
  const priced = (available.length ? available : variants).filter(variant => Number.isFinite(variant.price));
  const lowest = priced.reduce<ProductListVariant | undefined>((best, variant) => !best || variant.price < best.price ? variant : best, undefined);
  const image = product.images?.[0];
  const src = webUrl(image?.url, storeUrl);
  const searchText = [product.name, product.productType, ...(product.attributes ?? [])
    .filter(attribute => !/description|توضیحات/i.test(attribute.name))
    .map(attributeValue)].join(" ");
  const kind = kinds.find(([, pattern]) => pattern.test(searchText))?.[0];
  const audience = /زنانه|بانوان|\bwom[ae]n\b/i.test(searchText) ? "women"
    : /مردانه|آقایان|\bm[ae]n\b/i.test(searchText) ? "men" : undefined;
  const color = /مشکی|black/i.test(searchText) ? "#1c1c1c" : /دودی|خاکستری|gray|grey/i.test(searchText) ? "#5d6773"
    : /زرشکی|burgundy/i.test(searchText) ? "#7d2f45" : /زیتونی|olive/i.test(searchText) ? "#66704f" : undefined;

  return {
    id: product.id,
    name: product.name,
    href: localProductHref(product.url),
    image: src ? { src: src.href, alt: image?.alt } : undefined,
    searchText,
    kind,
    audience,
    color,
    price: lowest?.price,
    originalPrice: lowest?.originalPrice,
    varies: priced.some(variant => variant.price !== lowest?.price),
    soldOut: available.length === 0,
    variants: (product.dynamicFormId || product.eventEntityId ? [] : available)
      .filter(variant => !variant.dynamicFormId && Number.isFinite(variant.price))
      .map((variant, index) => ({ id: variant.id, label: variantLabel(variant, index), minimum: orderLimits(variant).minimum, price: variant.price })),
  };
}
