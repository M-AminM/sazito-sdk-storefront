import { Skeleton } from "@/components/ui/skeleton";

export default function OrderLoading() {
  return <>
    <h1>جزئیات سفارش</h1>
    <p role="status" className="sr-only">در حال بارگیری سفارش…</p>
    <div className="order-grid" aria-hidden="true">
      <div className="order-panel"><Skeleton className="h-5 w-36" /><Skeleton className="mt-4 h-20 w-full" /></div>
      <div className="order-panel"><Skeleton className="h-5 w-28" /><Skeleton className="mt-4 h-14 w-full" /></div>
    </div>
  </>;
}
