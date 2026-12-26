"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/storefront/product-media";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "./favorites";
import { number } from "./filters";
import { ProductCard } from "./product-card";
import { useCatalog } from "./use-catalog";

export function FavoritesList() {
  const favorites = useFavorites();
  const [selection, setSelection] = useState<{ favorites: number[]; page: number }>();
  const page = selection?.favorites === favorites ? selection.page : 1;
  const { data, pending, error, retry } = useCatalog(favorites.length ? {
    page, query: "", group: "all", sort: "newest", inStock: false, onSale: false, favorites,
  } : undefined);

  if (pending) return <>
    <p className="results-line" role="status">در حال بارگیری علاقه‌مندی‌ها…</p>
    <div className="catalog-grid" aria-hidden="true">
      {Array.from({ length: Math.min(favorites.length, 4) }, (_, index) => <Skeleton key={index} className="aspect-[3/4] rounded-none" />)}
    </div>
  </>;

  if (error) return <div className="empty-state" role="alert">
    <Icon name="box" size={36} />
    <h3>دریافت علاقه‌مندی‌ها ممکن نشد</h3>
    <Button className="primary-button" onClick={retry}>تلاش دوباره</Button>
  </div>;

  if (!data?.total) return <div className="empty-state">
    <Icon name="heart" size={36} />
    <h3>{favorites.length ? "محصولات ذخیره‌شده در فروشگاه نمایش داده نمی‌شوند" : "هنوز محصولی ذخیره نکرده‌اید"}</h3>
    {!favorites.length && <p>برای ذخیرهٔ هر محصول، روی قلب کنار آن بزنید.</p>}
    <Link href="/#collection" className="primary-button">مشاهدهٔ محصولات<Icon name="arrow" size={18} /></Link>
  </div>;

  const lastPage = data.totalPages;
  return <>
    <p className="results-line" role="status">{number.format(data.total)} محصول</p>
    <ul className="catalog-grid catalog-expanded" aria-label="محصولات ذخیره‌شده">
      {data.products.map(product => <li key={product.id}><ProductCard product={product} saved /></li>)}
    </ul>
    {(lastPage > 1 || page > 1) && <nav className="content-pagination catalog-pagination" aria-label="صفحه‌بندی علاقه‌مندی‌ها">
      <Button variant="outline" type="button" disabled={page <= 1} onClick={() => setSelection({ favorites, page: page - 1 })}>صفحهٔ قبل</Button>
      <span>صفحهٔ {number.format(page)} از {number.format(lastPage)}</span>
      <Button variant="outline" type="button" disabled={page >= lastPage} onClick={() => setSelection({ favorites, page: page + 1 })}>صفحهٔ بعد</Button>
    </nav>}
  </>;
}
