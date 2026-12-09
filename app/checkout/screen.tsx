"use client";

import { SazitoCheckoutPage } from "@sazito/checkout/next";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCheckoutClient } from "../checkout-provider";
import { StoreFooter } from "../store-chrome";

export function CheckoutScreen({ header }: { header: ReactNode }) {
  const client = useCheckoutClient();
  return <>
    {header}
    {client ? <SazitoCheckoutPage
      getOrderDetailsUrl={() => null}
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
