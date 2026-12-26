"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/storefront/product-media";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { searchTerm } from "./catalog-query";
import { number } from "./filters";
import { CatalogPhoto } from "./product-card";
import { useCatalog } from "./use-catalog";

export function StoreSearch({ showLabel }: { showLabel: boolean }) {
  const [open, setOpen] = useState(false);

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>
      <Button variant="ghost" size={showLabel ? "default" : "icon"} className={showLabel ? "header-search" : "icon-button"} aria-label="جستجوی محصولات">
        {showLabel && <span>جستجو</span>}<Icon name="search" size={19} />
      </Button>
    </DialogTrigger>
    {open && <SearchPanel close={() => setOpen(false)} />}
  </Dialog>;
}

function SearchPanel({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const term = searchTerm(query);
  const { data, error, pending, retry } = useCatalog(term ? {
    page, query: term, sort: "newest", group: "all", inStock: false, onSale: false,
  } : undefined);

  function changePage(nextPage: number) {
    setPage(nextPage);
    resultsRef.current?.scrollTo({ top: 0 });
    statusRef.current?.focus({ preventScroll: true });
  }

  return <DialogContent className="store-search-dialog" dir="rtl" aria-describedby={undefined} showCloseButton={false}
    onOpenAutoFocus={event => {
      event.preventDefault();
      inputRef.current?.focus({ preventScroll: true });
    }}>
    <div className="store-search-header">
      <div className="store-search-shell">
        <div className="store-search-heading">
          <DialogTitle>جستجوی محصولات</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="بستن جستجو"><Icon name="close" /></Button>
          </DialogClose>
        </div>
        <div className="store-search-field">
          <Icon name="search" size={22} />
          <Input ref={inputRef} type="search" aria-label="جستجو در محصولات" autoComplete="off"
            placeholder="نام یا نوع محصول را وارد کنید" maxLength={120} value={query} onChange={event => {
              setQuery(event.target.value);
              setPage(1);
              resultsRef.current?.scrollTo({ top: 0 });
            }} />
        </div>
      </div>
    </div>
    <div ref={resultsRef} className="store-search-scroll">
      <div className="store-search-shell store-search-results">
        {term && <>
          <p ref={statusRef} className="store-search-status" role="status" tabIndex={-1}>
            {pending ? "در حال جستجو…" : error ?? (data?.total
              ? `${number.format(data.total)} محصول` : "محصولی پیدا نشد. عبارت دیگری را امتحان کنید.")}
          </p>
          {error && <Button variant="outline" type="button" onClick={() => {
            retry();
            statusRef.current?.focus();
          }}>تلاش دوباره</Button>}
          {data && data.products.length > 0 && <ul className="store-search-grid">
            {data.products.map(product => {
              const details = <>
                <div className="store-search-thumb" aria-hidden="true"><CatalogPhoto product={product} /></div>
                <div className="store-search-product">
                  <strong><bdi>{product.name}</bdi></strong>
                  {product.price !== undefined && <span>{product.varies && "از "}<bdi>{number.format(product.price)}</bdi> تومان</span>}
                </div>
              </>;
              return <li key={product.id}>
                {product.href
                  ? <Link className="store-search-result" href={product.href} prefetch={false} onNavigate={close}>
                    {details}<Icon name="arrow" size={18} />
                  </Link>
                  : <div className="store-search-result">{details}</div>}
              </li>;
            })}
          </ul>}
          {data && (data.totalPages > 1 || page > 1) && <nav className="store-search-pagination" aria-label="صفحه‌بندی نتایج جستجو">
            <Button variant="outline" type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>صفحهٔ قبل</Button>
            <span>صفحهٔ {number.format(page)} از {number.format(Math.max(page, data.totalPages))}</span>
            <Button variant="outline" type="button" disabled={page >= data.totalPages} onClick={() => changePage(page + 1)}>صفحهٔ بعد</Button>
          </nav>}
        </>}
      </div>
    </div>
  </DialogContent>;
}
