import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/storefront/product-media";
import { StoreHeader } from "@/components/storefront/store-chrome";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentFrame, ContentPagination, readPage } from "@/features/content/content-frame";
import { createStorefrontClient } from "@/lib/sazito-client";
import { getStoreMenu } from "@/lib/storefront-content";
import { CatalogProductGrid } from "./catalog-product-grid";
import { queryCatalog } from "./catalog-server";
import { number } from "./filters";

type Listing = "offers" | "new-arrivals";
type SearchParams = Promise<{ page?: string | string[] }>;

const listings = {
  offers: {
    title: "پیشنهادهای ویژه",
    label: "محصولات تخفیف‌دار",
    emptyMessage: "در حال حاضر تخفیف فعالی وجود ندارد",
    browseHref: "/new-arrivals",
    browseLabel: "مشاهدهٔ تازه رسیده‌ها",
  },
  "new-arrivals": {
    title: "تازه رسیده‌ها",
    label: "جدیدترین محصولات فروشگاه",
    emptyMessage: "هنوز محصولی برای نمایش وجود ندارد",
    browseHref: "/#collection",
    browseLabel: "بازگشت به فروشگاه",
  },
} as const;

export function CatalogListing({ listing, searchParams }: { listing: Listing; searchParams: SearchParams }) {
  const { title } = listings[listing];
  const offers = listing === "offers";
  return <ContentFrame header={<Suspense fallback={<StoreHeader offersActive={offers} />}><ListingHeader offers={offers} /></Suspense>}>
    <div className="catalog-listing">
      {offers ? <header className="offers-heading">
        <div><h1 className="storefront-section-title">{title}</h1></div>
        <div className="offers-heading-image">
          <Image src="/images/collection-offers.webp" alt="" fill sizes="(max-width: 600px) 34vw, 42vw" />
        </div>
      </header> : <h1 className="storefront-section-title">{title}</h1>}
      <div id={offers ? undefined : "new-arrivals-products"}>
        <Suspense fallback={<ListingLoading />}>
          <ListingResults listing={listing} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  </ContentFrame>;
}

async function ListingHeader({ offers }: { offers: boolean }) {
  await io();
  return <StoreHeader menu={await getStoreMenu()} offersActive={offers} />;
}

function ListingLoading() {
  return <>
    <p className="results-line" role="status">در حال بارگیری محصولات…</p>
    <div className="catalog-grid" aria-hidden="true">
      {[1, 2, 3, 4].map(index => <Skeleton key={index} className="aspect-[3/4] rounded-none" />)}
    </div>
  </>;
}

async function ListingResults({ listing, searchParams }: { listing: Listing; searchParams: SearchParams }) {
  await io();
  const page = readPage((await searchParams).page);
  const path = `/${listing}`;
  const { label, emptyMessage, browseHref, browseLabel } = listings[listing];
  const client = createStorefrontClient();
  const data = client ? await queryCatalog(client, {
    page, query: "", group: listing === "offers" ? "sale" : "all", sort: "newest", inStock: false, onSale: false,
  }, AbortSignal.timeout(10_000)).catch(() => undefined) : undefined;
  if (data && page > Math.max(1, data.totalPages)) redirect(path);

  if (!data) return <div className="empty-state catalog-listing-state" role="alert">
    <Icon name="box" size={30} />
    <h2>دریافت محصولات ممکن نشد</h2>
    <a className="primary-button" href={page === 1 ? path : `${path}?page=${page}`}>تلاش دوباره</a>
  </div>;

  if (!data.products.length) return <div className="empty-state catalog-listing-state">
    <Icon name="bag" size={30} />
    <h2>{emptyMessage}</h2>
    <Link href={browseHref} className="primary-button">{browseLabel}<Icon name="arrow" size={18} /></Link>
  </div>;

  return <>
    <p className="results-line">{number.format(data.total)} محصول</p>
    <CatalogProductGrid products={data.products} label={label} />
    {listing === "new-arrivals"
      ? <NewArrivalsPagination page={page} lastPage={data.totalPages} />
      : <ContentPagination path={path} page={page} lastPage={data.totalPages} />}
  </>;
}

function NewArrivalsPagination({ page, lastPage }: { page: number; lastPage: number }) {
  if (lastPage <= 1) return null;
  const pages = Array.from(new Set([1, page - 1, page, page + 1, lastPage]))
    .filter(value => value >= 1 && value <= lastPage)
    .sort((a, b) => a - b);
  const href = (value: number) => `/new-arrivals${value === 1 ? "" : `?page=${value}`}#new-arrivals-products`;

  return <nav className="listing-pages" aria-label="صفحه‌بندی تازه رسیده‌ها">
    {page > 1
      ? <Link className="listing-page-step" href={href(page - 1)}><Icon name="chevron-previous" size={16} />صفحهٔ قبل</Link>
      : <span className="listing-page-step" aria-disabled="true"><Icon name="chevron-previous" size={16} />صفحهٔ قبل</span>}
    <ol className="listing-page-numbers">
      {pages.flatMap((value, index) => {
        const label = `صفحهٔ ${number.format(value)}`;
        const item = <li key={value}>{value === page
          ? <span className="listing-page-number" aria-label={label} aria-current="page">{number.format(value)}</span>
          : <Link className="listing-page-number" href={href(value)} aria-label={label}>{number.format(value)}</Link>}
        </li>;
        return index > 0 && value - pages[index - 1] > 1
          ? [<li key={`gap-${value}`} className="listing-page-gap" aria-hidden="true">…</li>, item]
          : [item];
      })}
    </ol>
    {page < lastPage
      ? <Link className="listing-page-step" href={href(page + 1)}>صفحهٔ بعد<Icon name="chevron-next" size={16} /></Link>
      : <span className="listing-page-step" aria-disabled="true">صفحهٔ بعد<Icon name="chevron-next" size={16} /></span>}
  </nav>;
}
