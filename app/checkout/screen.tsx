"use client";

import { Button as CheckoutButton, SazitoCheckoutPage, useCheckout, type RenderButtonProps } from "@sazito/checkout/next";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { useCheckoutClient } from "@/features/checkout/checkout-provider";
import { StoreFooter } from "@/components/storefront/store-chrome";

export function CheckoutScreen({ header }: { header: ReactNode }) {
  const client = useCheckoutClient();
  return <>
    {header}
    {client ? <SazitoCheckoutPage
      renderNextButton={props => <CheckoutNextButton {...props} />}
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

function CheckoutNextButton({ loading, disabled, onClick, children }: RenderButtonProps) {
  const { state } = useCheckout();
  const hintId = useId();
  const noMethods = state.step === "payment" && !loading && state.paymentMethods.length === 0;
  const button = <CheckoutButton className="szc-footer__next" loading={loading} disabled={disabled}
    onClick={onClick} aria-describedby={noMethods ? hintId : undefined}>{children}</CheckoutButton>;

  if (!noMethods) return button;
  return <div className="checkout-payment-unavailable">
    <p id={hintId} role="status">برای این سفارش روش پرداختی در دسترس نیست. لطفاً با پشتیبانی فروشگاه تماس بگیرید.</p>
    {button}
  </div>;
}
