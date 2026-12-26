import { Skeleton } from "@/components/ui/skeleton";
import { ProductBreadcrumbs } from "@/features/products/product-breadcrumbs";

export default function ProductLoading() {
  return <main className="shop-product-page shell detail-main">
    <ProductBreadcrumbs><span aria-hidden="true">جزئیات محصول</span></ProductBreadcrumbs>
    <p className="sr-only" role="status">در حال بارگیری جزئیات محصول…</p>
    <div className="detail-grid" aria-hidden="true">
      <div className="detail-gallery">
        <div className="detail-main-photo"><Skeleton className="aspect-square w-full rounded-none" /></div>
      </div>
      <div className="detail-summary detail-summary-loading">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-4/5" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="my-2 h-7 w-28" />
        <div className="grid gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <Skeleton className="mt-2 h-[54px] w-full rounded-full" />
      </div>
    </div>
  </main>;
}
