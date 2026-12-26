import type { Metadata } from "next";
import { CatalogListing } from "@/features/catalog/catalog-listing";

export const metadata: Metadata = { title: "تازه رسیده‌ها | پالس" };

export default function NewArrivalsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  return <CatalogListing listing="new-arrivals" searchParams={searchParams} />;
}
