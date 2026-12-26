import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { StoreHeader } from "@/components/storefront/store-chrome";
import { getStoreMenu } from "@/lib/storefront-content";

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <>
    <a className="skip-link" href="#product-details">رفتن به جزئیات محصول</a>
    <Suspense fallback={<StoreHeader />}><ProductHeader /></Suspense>
    <div id="product-details">{children}</div>
  </>;
}

async function ProductHeader() {
  await io();
  return <StoreHeader menu={await getStoreMenu()} />;
}
