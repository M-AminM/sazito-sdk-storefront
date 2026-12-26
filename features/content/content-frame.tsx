import type { MenuItem } from "@sazito/client-sdk";
import Link from "next/link";
import type { ReactNode } from "react";
import { StoreFooter, StoreHeader } from "@/components/storefront/store-chrome";

export function ContentFrame({ menu, header, children }: { menu?: MenuItem[]; header?: ReactNode; children: ReactNode }) {
  return <>
    {header ?? <StoreHeader menu={menu} />}
    <main className="shell storefront-content">{children}</main>
    <StoreFooter />
  </>;
}

export function ContentUnavailable() {
  return <div className="content-state"><h1>دریافت محتوا ممکن نشد</h1>
    <p>لطفاً کمی بعد دوباره تلاش کنید.</p><Link className="primary-button" href="/">بازگشت به فروشگاه</Link>
  </div>;
}

export function ContentLoading() {
  return <main className="shell storefront-content" role="status">در حال بارگذاری…</main>;
}

export function ContentPagination({ path, page, lastPage }: { path: string; page: number; lastPage: number }) {
  if (page <= 1 && lastPage <= 1) return null;
  return <nav className="content-pagination" aria-label="صفحه‌بندی">
    {page > 1 && <Link href={page === 2 ? path : `${path}?page=${page - 1}`}>صفحهٔ قبل</Link>}
    {page < lastPage && <Link href={`${path}?page=${page + 1}`}>صفحهٔ بعد</Link>}
  </nav>;
}

export function readPage(value: string | string[] | undefined) {
  const page = typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : 1;
  return Number.isSafeInteger(page) ? page : 1;
}
