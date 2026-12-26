import { Suspense } from "react";
import { io } from "next/cache";
import { getStoreMenu } from "@/lib/storefront-content";
import { StoreHeader } from "@/components/storefront/store-chrome";
import type { Metadata } from "next";
import "@sazito/checkout/styles.css";
import { CheckoutScreen } from "./screen";

export const metadata: Metadata = {
  title: "سبد خرید و تسویه‌حساب | پالس",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutScreen header={<Suspense fallback={<StoreHeader />}><CheckoutHeader /></Suspense>} />;
}

async function CheckoutHeader() {
  await io();
  return <StoreHeader menu={await getStoreMenu()} />;
}
