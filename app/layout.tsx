import type { Metadata } from "next";
import { CheckoutProvider } from "./checkout-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "پالس | برای تکرار بعدی",
  description: "پوشاک و استایل ورزشی؛ برای تمرین، برای هر روز. فروشگاه فارسی با قدرت سازیتو.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="fa" dir="rtl"><body>
    <CheckoutProvider domain={process.env.SAZITO_STORE_DOMAIN?.trim()}>{children}</CheckoutProvider>
  </body></html>;
}
