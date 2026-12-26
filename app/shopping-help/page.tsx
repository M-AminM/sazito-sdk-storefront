import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ContentFrame } from "@/features/content/content-frame";
import { createStorefrontClient } from "@/lib/sazito-client";
import { cmsTitle, contentRequest, getStoreOrigin, storefrontHref } from "@/lib/storefront-content";

export const metadata: Metadata = { title: "ارسال و بازگشت | پالس" };

export default function ShoppingHelpPage() {
  const storeOrigin = getStoreOrigin();
  return <ContentFrame>
    <article className="cms-article purchase-help">
      <h1 className="storefront-section-title">ارسال و بازگشت</h1>
      <section id="shipping">
        <h2>ارسال و تحویل</h2>
        <p>پس از انتخاب آدرس، روش‌های ارسال موجود و هزینهٔ هر روش را در تسویه‌حساب بررسی کنید. اگر خرید در فروشگاه عرضه‌کننده انجام می‌شود، جزئیات ارسال را همان‌جا ببینید.</p>
        <Link href="/checkout" className="text-button">رفتن به سبد خرید</Link>
      </section>
      <section id="returns">
        <h2>بازگشت و تعویض</h2>
        <p>پیش از خرید، شرایط و مهلت بازگشت یا تعویض کالای انتخابی را از فروشگاه عرضه‌کننده بپرسید. برای پیگیری سفارش ثبت‌شده، شمارهٔ سفارش را در دسترس داشته باشید.</p>
        {storeOrigin && <a className="text-button" href={storeOrigin}>رفتن به فروشگاه عرضه‌کننده</a>}
      </section>
      <Suspense fallback={null}><PublishedPolicies /></Suspense>
    </article>
  </ContentFrame>;
}

async function PublishedPolicies() {
  await io();
  const client = createStorefrontClient();
  const response = await client?.cms.listPages({ page: 1, pageSize: 100 }, contentRequest).catch(() => undefined);
  const policies = (response?.data?.items ?? []).flatMap(page => {
    if (page.enabled === false) return [];
    const title = cmsTitle(page);
    const href = page.url && storefrontHref(page.url);
    return title && href && /شرایط ارسال|ارسال و تحویل|بازگشت|مرجوعی|تعویض/.test(title) ? [{ title, href }] : [];
  });
  if (!policies.length) return null;
  return <nav aria-label="سیاست‌های منتشرشدهٔ فروشگاه">
    <h2>سیاست‌های فروشگاه</h2>
    <ul>{policies.map(({ title, href }) => <li key={href}><Link className="text-button" href={href}>{title}</Link></li>)}</ul>
  </nav>;
}
