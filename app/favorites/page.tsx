import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { StoreHeader } from "@/components/storefront/store-chrome";
import { FavoritesList } from "@/features/catalog/favorites-list";
import { ContentFrame } from "@/features/content/content-frame";
import { getStoreMenu } from "@/lib/storefront-content";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها | پالس" };

export default function FavoritesPage() {
  return <ContentFrame header={<Suspense fallback={<StoreHeader favoritesActive />}><FavoritesHeader /></Suspense>}>
    <h1 className="storefront-section-title">علاقه‌مندی‌ها</h1>
    <FavoritesList />
  </ContentFrame>;
}

async function FavoritesHeader() {
  await io();
  return <StoreHeader menu={await getStoreMenu()} favoritesActive />;
}
