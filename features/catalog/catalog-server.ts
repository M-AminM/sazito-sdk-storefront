import "server-only";

import type { CategoryTreeNode, ProductListItem, ProductSort, RequestOptions, SazitoClient } from "@sazito/client-sdk";
import { getStoreOrigin } from "@/lib/storefront-content";
import { catalogPageSize, type CatalogCategory, type CatalogPage, type CatalogQuery } from "./catalog-query";
import { matchesGroup, sortProducts } from "./filters";
import { toCatalogProduct } from "./product";

const requestOptions = { timeout: 8000, retries: 0, cache: false } satisfies RequestOptions;
const listSorts = { newest: "newest", "price-asc": "!price", "price-desc": "price", name: undefined } satisfies Record<CatalogQuery["sort"], ProductSort | undefined>;

export async function getCatalogCategories(client: SazitoClient): Promise<CatalogCategory[]> {
  const result = await client.categories.list(undefined, requestOptions).catch(() => undefined);
  const items = new Map<number, string>();

  // Read the tree as well as the flat list because some storefronts publish children only in the tree.
  function add(nodes: CategoryTreeNode[]) {
    for (const node of nodes) {
      const item = node.entity;
      if (item?.enabled === false) continue;
      const id = item?.id ?? node.entityId;
      if (Number.isSafeInteger(id) && id > 0 && item?.name?.trim()) items.set(id, item.name.trim());
      add(node.children ?? []);
    }
  }

  add(result?.data?.tree?.treeStructure?.nodes ?? []);
  for (const item of result?.data?.categories ?? []) {
    if (item.enabled !== false && item.id && item.name?.trim() && !items.has(item.id)) items.set(item.id, item.name.trim());
  }
  return [...items].map(([id, name]) => ({ id, name }));
}

type ProductPage = { items: ProductListItem[]; total: number; totalPages: number };

export async function queryCatalog(client: SazitoClient, query: CatalogQuery, signal: AbortSignal): Promise<CatalogPage> {
  const favorites = query.favorites && new Set(query.favorites);
  if (favorites && !favorites.size) return { products: [], total: 0, totalPages: 0 };
  const options = { ...requestOptions, signal };
  const onSale = query.onSale || query.group === "sale";
  const customGroup = !query.category && query.group !== "all" && query.group !== "sale";
  // Search has category and price filters, but doesn't accept listing sort, stock or discount.
  // Read all matching pages before applying those options so no results are lost at page boundaries.
  const scan = Boolean(favorites || customGroup || query.inStock || query.sort === "name"
    || (query.query && (onSale || query.sort !== "newest")));

  async function fetchPage(page: number, pageSize: number): Promise<ProductPage> {
    if (query.query) {
      const { data, error } = await client.search.query(query.query, {
        page, pageSize, categoryId: query.category, minPrice: query.minPrice, maxPrice: query.maxPrice,
      }, options);
      const products = data?.products;
      if (error || !Array.isArray(products?.items)) throw new Error("Catalog search unavailable");
      return { items: products.items, total: products.total, totalPages: Math.ceil(products.total / (products.pageSize || pageSize)) };
    }

    const { data, error } = await client.products.list({
      page, pageSize, categories: query.category, sort: listSorts[query.sort] ?? "newest",
      priceMin: query.minPrice, priceMax: query.maxPrice, discountedOnly: onSale || undefined,
    }, options);
    if (error || !Array.isArray(data?.items)) throw new Error("Catalog listing unavailable");
    return { items: data.items, total: data.total, totalPages: data.totalPages ?? Math.ceil(data.total / (data.pageSize || pageSize)) };
  }

  const storeOrigin = getStoreOrigin();
  const mapProduct = (item: ProductListItem) => toCatalogProduct(item, storeOrigin);
  if (!scan) {
    const data = await fetchPage(query.page, catalogPageSize);
    return { products: data.items.filter(item => item.enabled).map(mapProduct), total: data.total, totalPages: data.totalPages };
  }

  const first = await fetchPage(1, 100);
  const items = new Map(first.items.map(item => [item.id, item]));
  for (let page = 2; page <= first.totalPages; page += 4) {
    signal.throwIfAborted();
    const length = Math.min(4, first.totalPages - page + 1);
    const batch = await Promise.all(Array.from({ length }, (_, i) => fetchPage(page + i, 100)));
    for (const result of batch) {
      for (const item of result.items) {
        if (!items.has(item.id)) items.set(item.id, item);
      }
    }
  }

  const products = [...items.values()]
    .filter(item => item.enabled && (!favorites || favorites.has(item.id))
      && (!query.query || !onSale || item.variants?.some(variant =>
        variant.enabled && variant.originalPrice !== undefined && variant.originalPrice > variant.price)))
    .map(mapProduct)
    .filter(product => (!customGroup || matchesGroup(product, query.group)) && (!query.inStock || !product.soldOut));

  const sorted = query.query || query.sort === "name" ? sortProducts(products, query.sort) : products;
  const offset = (query.page - 1) * catalogPageSize;
  return { products: sorted.slice(offset, offset + catalogPageSize), total: sorted.length, totalPages: Math.ceil(sorted.length / catalogPageSize) };
}
