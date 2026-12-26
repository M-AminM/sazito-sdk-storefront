"use client";

import { SazitoCheckoutPage } from "@sazito/checkout/next";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCheckoutClient } from "@/features/checkout/checkout-provider";
import { StoreFooter } from "@/components/storefront/store-chrome";

export function CheckoutScreen({ header }: { header: ReactNode }) {
  const client = useCheckoutClient();
  return <>
    {header}
    {client ? <SazitoCheckoutPage
      getOrderDetailsUrl={order => order.orderIdentifier?.trim() && order.id != null
        ? `/orders/${encodeURIComponent(String(order.id))}?identifier=${encodeURIComponent(order.orderIdentifier)}`
        : null}
      config={{
        locale: "fa",
        continueShoppingUrl: "/#collection",
        currencyLabel: "تومان",
        theme: {
          accent: "#171717",
          accentForeground: "#ffffff",
          fontFamily: "Vazirmatn, Tahoma, sans-serif",
          radius: 4,
        },
      }}
    /> : <main className="shell detail-error">
      <h1>تسویه‌حساب در دسترس نیست</h1>
      <p>اتصال به فروشگاه سازیتو تنظیم نشده است.</p>
      <Link className="primary-button" href="/#collection">بازگشت به فروشگاه</Link>
    </main>}
    <StoreFooter />
  </>;
}
