import type { Metadata } from "next";
import { CheckoutProvider } from "@/features/checkout/checkout-provider";
import { StoreThemeProvider } from "@/components/storefront/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "پالس | برای تکرار بعدی",
  description: "پوشاک و استایل ورزشی؛ برای تمرین، برای هر روز. فروشگاه فارسی با قدرت سازیتو.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="fa" dir="rtl" data-scroll-behavior="smooth" suppressHydrationWarning><body>
    <StoreThemeProvider><CheckoutProvider domain={process.env.SAZITO_STORE_DOMAIN?.trim()}>{children}</CheckoutProvider></StoreThemeProvider>
  </body></html>;
}
