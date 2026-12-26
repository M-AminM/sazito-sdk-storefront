"use client";

import type { MenuItem } from "@sazito/client-sdk";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/storefront/product-media";
import { StoreFooter, StoreHeader } from "@/components/storefront/store-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/features/checkout/checkout-provider";
import { Campaigns, ShoppingGuides } from "./campaigns";
import { useFavorites } from "./favorites";
import { rememberCatalogPosition, restoreCatalogPosition, useCatalogView, type CatalogView } from "./catalog-history";
import { catalogPageSize, parsePrice, searchTerm, sortOptions, type CatalogCategory } from "./catalog-query";
import { groups, money, normalizeSearch, number, type CatalogGroup, type SortOrder } from "./filters";
import { useCatalog } from "./use-catalog";
import { Hero } from "./hero";
import { ProductCard } from "./product-card";
import { useProductRail } from "./product-rail";
import { PurchaseSet } from "./purchase-set";
import { ShopTools, ToolTiles } from "./shop-tools";
import { toolLabels, type ShopTool } from "./tool-links";
import type { CatalogProduct } from "./product";

type InitialView = Partial<Record<"group" | "query" | "tool" | "search", string | string[]>>;
const tabs = Object.entries(groups) as [CatalogGroup, string][];
const defaultFilters = { group: "all", query: "", sort: "newest", inStock: false, onSale: false, category: undefined, minPrice: "", maxPrice: "", page: 1 } as const;

export function Shop({ products, menu, storeUrl, newsletterUrl, categories = [], loading = false, error, total, initial, quickAdd = true }: {
  products: CatalogProduct[];
  menu?: MenuItem[];
  storeUrl?: string;
  newsletterUrl?: string;
  categories?: CatalogCategory[];
  loading?: boolean;
  error?: string;
  total?: number;
  initial?: InitialView;
  quickAdd?: boolean;
}) {
  const groupParam = initial?.group;
  const toolParam = initial?.tool;
  const { view, update } = useCatalogView({
    ...defaultFilters,
    group: typeof groupParam === "string" && Object.hasOwn(groups, groupParam) ? groupParam as CatalogGroup : "all",
    query: typeof initial?.query === "string" ? initial.query : "",
    expanded: Boolean(groupParam),
    showFilters: Boolean(initial?.search || initial?.query),
  });
  const { group, query, expanded, sort, inStock, onSale, category, minPrice, maxPrice, page, showFilters } = view;
  const [tool, setTool] = useState<ShopTool | undefined>(typeof toolParam === "string" && Object.hasOwn(toolLabels, toolParam) ? toolParam as ShopTool : undefined);
  const [purchase, setPurchase] = useState<CatalogProduct[]>([]);
  const modalOpener = useRef<HTMLElement>(null);
  const favorites = useFavorites();
  const { canAdd } = useCart();

  const term = searchTerm(query);
  const min = parsePrice(minPrice);
  const max = parsePrice(maxPrice);
  const invalidPrice = Boolean((minPrice.trim() && min === undefined) || (maxPrice.trim() && max === undefined)
    || (min !== undefined && max !== undefined && min > max));
  const groupCategory = group !== "all" && group !== "sale"
    ? categories.find(item => normalizeSearch(item.name) === normalizeSearch(groups[group]))?.id : undefined;
  const categoryId = category ?? groupCategory;
  const showRemote = Boolean(term || group !== "all" || category || min !== undefined || max !== undefined
    || inStock || onSale || sort !== "newest" || page !== 1);
  const remote = useCatalog(showRemote && !invalidPrice ? {
    page, query: term, group, sort, category: categoryId, minPrice: min, maxPrice: max,
    inStock, onSale,
  } : undefined);
  const pending = loading || remote.pending;
  const catalogError = showRemote ? remote.error : error;
  const results = showRemote ? remote.data?.products ?? [] : products.slice(0, catalogPageSize);
  const resultCount = showRemote ? remote.data?.total ?? 0 : total ?? products.length;
  const pages = showRemote ? remote.data?.totalPages ?? 0 : Math.ceil(resultCount / catalogPageSize);
  const inRail = !expanded && !pending && !catalogError;
  const { ref: railRef, controls, scroll: scrollRail, reset: resetRail } = useProductRail(inRail, results.length);
  const title = term ? "نتایج جستجو" : group !== "all" ? groups[group]
    : categories.find(item => item.id === category)?.name ?? "تازه رسیده‌ها";
  const chips: { key: string; label: string; clear: Partial<CatalogView> }[] = [];
  if (term) chips.push({ key: "query", label: `جستجو: ${term}`, clear: { query: "" } });
  if (group !== "all" && group !== "sale") chips.push({ key: "group", label: groups[group], clear: { group: "all" } });
  if (category) chips.push({ key: "category", label: categories.find(item => item.id === category)?.name ?? "دسته‌بندی فروشگاه", clear: { category: undefined } });
  if (sort !== "newest") chips.push({ key: "sort", label: sortOptions[sort], clear: { sort: "newest" } });
  if (inStock) chips.push({ key: "stock", label: "فقط موجودها", clear: { inStock: false } });
  if (onSale || group === "sale") chips.push({ key: "sale", label: "فقط تخفیف‌دارها", clear: { onSale: false, group: group === "sale" ? "all" : group } });
  if (minPrice.trim()) chips.push({ key: "min", label: `از ${min === undefined ? minPrice : money(min)}`, clear: { minPrice: "" } });
  if (maxPrice.trim()) chips.push({ key: "max", label: `تا ${max === undefined ? maxPrice : money(max)}`, clear: { maxPrice: "" } });

  useEffect(() => {
    if (pending) return;
    const frame = requestAnimationFrame(() => restoreCatalogPosition(railRef.current));
    return () => cancelAnimationFrame(frame);
  }, [pending, railRef]);

  function goToCollection() {
    document.getElementById("collection")?.scrollIntoView();
  }

  function browse(group: CatalogGroup = "all") {
    update({ ...defaultFilters, group });
    setTool(undefined);
    resetRail();
    goToCollection();
  }

  function applyFilters(patch: Partial<CatalogView>) {
    update({ ...patch, page: 1 });
    resetRail();
  }

  function rememberOpener() {
    modalOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  function restoreFocus() {
    requestAnimationFrame(() => modalOpener.current?.focus({ preventScroll: true }));
  }

  function openTool(next: ShopTool) {
    rememberOpener();
    setTool(next);
  }

  function openPurchase(items: CatalogProduct[]) {
    if (!tool) rememberOpener();
    setTool(undefined);
    setPurchase(items);
  }

  return <>
    <a className="skip-link" href="#collection">رفتن به محصولات</a>
    <StoreHeader homepage menu={menu} onShop={() => browse()} />
    <main className="retail-home">
      <Hero onBrowse={browse} />
      <section className="shell collection" id="collection" aria-labelledby="collection-title">
        <div className="section-heading">
          <h2 id="collection-title">{title}</h2>
          {inRail && results.length > 1 && <div className="rail-arrows">
            <Button size="icon" variant="outline" aria-label="محصولات قبلی" disabled={!controls.previous} onClick={() => scrollRail("previous")}><Icon name="chevron-previous" size={15} /></Button>
            <Button size="icon" variant="outline" aria-label="محصولات بعدی" disabled={!controls.next} onClick={() => scrollRail("next")}><Icon name="chevron-next" size={15} /></Button>
          </div>}
        </div>
        <div className="collection-filter-row">
          <div className="collection-tabs" role="group" aria-label="دسته‌بندی محصولات">
            {tabs.map(([key, label]) => <button type="button" key={key} className={group === key ? "selected" : ""} aria-pressed={group === key}
              onClick={() => applyFilters({ group: key, category: undefined })}>{label}</button>)}
          </div>
          <div className="shelf-actions">
            <Button className="px-0 font-bold hover:text-muted-foreground hover:no-underline" variant="link" onClick={() => update({ expanded: !expanded })}>{expanded ? "نمایش ردیفی" : "مشاهده همه"}</Button>
            <Button className="shelf-filter" variant="ghost" aria-expanded={showFilters} aria-controls="collection-refinements"
              onClick={() => update({ showFilters: !showFilters })}><Icon name="filter" size={16} />فیلترها</Button>
          </div>
        </div>
        <div id="collection-refinements" className="collection-refinements" hidden={!showFilters}>
          <div className="catalog-toolbar">
            <label className="catalog-search"><Icon name="search" size={18} />
              <Input aria-label="جستجو در محصولات" type="search" placeholder="جستجو در محصولات" value={query}
                maxLength={120} onChange={event => applyFilters({ query: event.target.value })} />
            </label>
            <div className="toolbar-filters">
              <label className="stock-filter"><input type="checkbox" checked={inStock} onChange={event => applyFilters({ inStock: event.target.checked })} /><span>فقط موجودها</span></label>
              <Select dir="rtl" value={sort} onValueChange={value => applyFilters({ sort: value as SortOrder })}>
                <SelectTrigger aria-label="مرتب‌سازی محصولات"><Icon name="filter" size={17} /><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(sortOptions).map(([value, label]) => <SelectItem key={value} value={value}>{term && value === "newest" ? "مرتبط‌ترین" : label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="toolbar-filters catalog-extra-filters">
            {categories.length > 0 && <Select dir="rtl" value={category ? String(category) : "all"} onValueChange={value =>
              applyFilters({ category: value === "all" ? undefined : Number(value), group: group === "sale" ? group : "all" })}>
              <SelectTrigger aria-label="دسته‌بندی فروشگاه"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه دسته‌بندی‌ها</SelectItem>
                {categories.map(item => <SelectItem key={item.id} value={String(item.id)}>{item.name}</SelectItem>)}
              </SelectContent>
            </Select>}
            <label className="stock-filter"><input type="checkbox" checked={onSale || group === "sale"} onChange={event =>
              applyFilters({ onSale: event.target.checked, group: !event.target.checked && group === "sale" ? "all" : group })} /><span>فقط تخفیف‌دارها</span></label>
            <Input className="catalog-price" inputMode="numeric" aria-label="کمترین قیمت" placeholder="کمترین قیمت (تومان)"
              value={minPrice} aria-invalid={invalidPrice} onChange={event => applyFilters({ minPrice: event.target.value })} />
            <Input className="catalog-price" inputMode="numeric" aria-label="بیشترین قیمت" placeholder="بیشترین قیمت (تومان)"
              value={maxPrice} aria-invalid={invalidPrice} onChange={event => applyFilters({ maxPrice: event.target.value })} />
          </div>
          {invalidPrice && <p className="shop-error" role="alert">بازهٔ قیمت را با اعداد معتبر و به ترتیب وارد کنید.</p>}
        </div>
        {chips.length > 0 && <div className="catalog-filter-chips" role="group" aria-label="فیلترهای فعال">
          {chips.map(({ key, label, clear }) => <Button key={key} type="button" className="catalog-filter-chip"
            variant="outline" aria-label={`حذف فیلتر ${label}`} onClick={() => applyFilters(clear)}>
            <bdi>{label}</bdi><Icon name="close" size={14} />
          </Button>)}
          <Button type="button" variant="link" onClick={() => applyFilters(defaultFilters)}>پاک کردن همه</Button>
        </div>}
        <div className="results-line">
          <span role="status">{pending ? "در حال دریافت محصولات…" : !invalidPrice && !catalogError ? `${number.format(resultCount)} محصول` : ""}</span>
        </div>
        {invalidPrice ? null : pending ? <div className="catalog-grid" aria-busy="true">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="aspect-[3/4] rounded-none" />)}</div>
          : catalogError ? <div className="empty-state" role="alert"><Icon name="box" size={36} /><h3>دریافت محصولات ممکن نشد</h3>
            <p>{catalogError}</p><Button className="primary-button" onClick={showRemote ? remote.retry : () => window.location.reload()}>تلاش دوباره<Icon name="arrow" /></Button></div>
          : results.length ? <ul ref={railRef} className={`catalog-grid ${expanded ? "catalog-expanded" : "product-rail"}`} aria-label="محصولات فروشگاه">
            {results.map(product => <li key={product.id}><ProductCard product={product} saved={favorites.includes(product.id)}
              onProductNavigate={() => rememberCatalogPosition(railRef.current)}
              onQuickAdd={quickAdd && canAdd ? item => openPurchase([item]) : undefined} /></li>)}
          </ul>
          : <div className="empty-state"><Icon name="search" size={36} />
            <h3>محصولی با این مشخصات پیدا نشد</h3>
            <p>فیلترها یا عبارت جستجو را تغییر بده.</p>
            <Button className="underlined-link" variant="link" onClick={() => browse()}>نمایش همه محصولات<Icon name="arrow" size={17} /></Button>
          </div>}
        {!pending && chips.length === 0 && <Link className="primary-button more-link" href="/new-arrivals"
          onNavigate={() => rememberCatalogPosition(railRef.current)}>
          مشاهدهٔ همه تازه رسیده‌ها<Icon name="arrow" size={18} />
        </Link>}
        {!invalidPrice && !pending && !catalogError && chips.length > 0 && (pages > 1 || page > 1) && <nav className="content-pagination catalog-pagination" aria-label="صفحه‌بندی محصولات">
          <Button variant="outline" type="button" disabled={page <= 1} onClick={() => { update({ page: page - 1 }); resetRail(); goToCollection(); }}>صفحهٔ قبل</Button>
          <span>صفحهٔ {number.format(page)} از {number.format(Math.max(pages, 1))}</span>
          <Button variant="outline" type="button" disabled={page >= pages} onClick={() => { update({ page: page + 1 }); resetRail(); goToCollection(); }}>صفحهٔ بعد</Button>
        </nav>}
      </section>
      <ToolTiles launch={openTool} />
      <Campaigns onBrowse={browse} />
      <ShoppingGuides onSize={() => openTool("size")} />
    </main>
    <StoreFooter retail storeUrl={storeUrl} newsletterUrl={newsletterUrl} />
    {tool && <ShopTools key={tool} tool={tool} products={products} favorites={favorites} close={() => { setTool(undefined); restoreFocus(); }}
      launch={setTool} onPurchase={openPurchase} onBrowse={() => browse()} />}
    {purchase.length > 0 && <PurchaseSet products={purchase} onClose={() => { setPurchase([]); restoreFocus(); }} />}
  </>;
}
