import type { Metadata } from "next";
import { CatalogListing } from "@/features/catalog/catalog-listing";

export const metadata: Metadata = { title: "پیشنهادهای ویژه | پالس" };

export default function OffersPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  return <CatalogListing listing="offers" searchParams={searchParams} />;
}
