import { groups, type CatalogGroup, type SortOrder } from "./filters";
import type { CatalogProduct } from "./product";

export const catalogPageSize = 24;
export const sortOptions = { newest: "جدیدترین", "price-asc": "ارزان‌ترین", "price-desc": "گران‌ترین", name: "نام محصول" };

export type CatalogCategory = { id: number; name: string };
export type CatalogQuery = {
  page: number;
  query: string;
  sort: SortOrder;
  group: CatalogGroup;
  category?: number;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  onSale: boolean;
  favorites?: number[];
};
export type CatalogPage = { products: CatalogProduct[]; total: number; totalPages: number };

export function parsePrice(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const normalized = value.trim()
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
    .replace(/[٬,]/g, "");
  const price = /^\d+$/.test(normalized) ? Number(normalized) : NaN;
  return Number.isSafeInteger(price) ? price : undefined;
}

export function searchTerm(value: string) {
  return value.normalize("NFKC").replace(/ي/g, "ی").replace(/ك/g, "ک").trim().slice(0, 120);
}

export function parseCatalogQuery(value: unknown): CatalogQuery | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const input = value as Record<string, unknown>;
  const positiveInteger = (item: unknown): item is number => typeof item === "number" && Number.isSafeInteger(item) && item > 0;
  const nonNegativeInteger = (item: unknown): item is number => item === 0 || positiveInteger(item);
  if (!positiveInteger(input.page) || typeof input.query !== "string"
    || typeof input.sort !== "string" || !Object.hasOwn(sortOptions, input.sort)
    || typeof input.group !== "string" || !Object.hasOwn(groups, input.group)
    || (input.category !== undefined && !positiveInteger(input.category))
    || (input.minPrice !== undefined && !nonNegativeInteger(input.minPrice))
    || (input.maxPrice !== undefined && !nonNegativeInteger(input.maxPrice))
    || (nonNegativeInteger(input.minPrice) && nonNegativeInteger(input.maxPrice) && input.minPrice > input.maxPrice)
    || (input.favorites !== undefined && (!Array.isArray(input.favorites) || !input.favorites.every(positiveInteger)))) return;

  return {
    page: input.page,
    query: searchTerm(input.query),
    group: input.group as CatalogGroup,
    sort: input.sort as SortOrder,
    category: input.category,
    minPrice: input.minPrice,
    maxPrice: input.maxPrice,
    inStock: input.inStock === true,
    onSale: input.onSale === true,
    favorites: input.favorites === undefined ? undefined : [...new Set(input.favorites)],
  };
}
