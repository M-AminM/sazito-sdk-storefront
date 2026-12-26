import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/storefront/product-media";

export function ProductBreadcrumbs({ children }: { children: ReactNode }) {
  return <nav className="breadcrumbs" aria-label="مسیر صفحه">
    <Link href="/">خانه</Link>
    <Icon name="chevron-next" size={11} />
    <Link href="/#collection">فروشگاه</Link>
    <Icon name="chevron-next" size={11} />
    {children}
  </nav>;
}
