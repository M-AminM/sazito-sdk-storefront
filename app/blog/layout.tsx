import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { StoreHeader } from "@/components/storefront/store-chrome";
import { ContentFrame } from "@/features/content/content-frame";
import { getStoreMenu } from "@/lib/storefront-content";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <ContentFrame header={<Suspense fallback={<StoreHeader />}><BlogHeader /></Suspense>}>
    {children}
  </ContentFrame>;
}

async function BlogHeader() {
  await io();
  return <StoreHeader menu={await getStoreMenu()} />;
}
