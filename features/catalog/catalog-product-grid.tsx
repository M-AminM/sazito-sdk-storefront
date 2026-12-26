"use client";

import { useFavorites } from "./favorites";
import { ProductCard } from "./product-card";
import type { CatalogProduct } from "./product";

export function CatalogProductGrid({ products, label }: { products: CatalogProduct[]; label: string }) {
  const favorites = useFavorites();
  return <ul className="catalog-grid" aria-label={label}>
    {products.map(product => <li key={product.id}>
      <ProductCard product={product} saved={favorites.includes(product.id)} />
    </li>)}
  </ul>;
}
