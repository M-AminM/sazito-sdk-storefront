import type { Metadata } from "next";
import { Suspense } from "react";
import type { SazitoClient } from "@sazito/client-sdk";
import { io } from "next/cache";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/storefront/product-media";
import { attributeValue } from "@/features/catalog/product";
import { money, number } from "@/features/catalog/filters";
import { createStorefrontClient } from "@/lib/sazito-client";
import { getOrderReviewUrl } from "@/features/reviews/review-data";
import { localProductHref } from "@/lib/product-links";

export const metadata: Metadata = {
  title: "جزئیات سفارش | پالس",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  await io();
  const [{ id }, { identifier }] = await Promise.all([params, searchParams]);
  if (!id.trim() || typeof identifier !== "string" || !identifier.trim()) {
    return <OrderUnavailable message="برای مشاهدهٔ سفارش، پیوند کامل سفارش را باز کنید." />;
  }

  const client = createStorefrontClient();
  const result = await client?.orders.get(id, identifier, { cache: false, timeout: 8000, retries: 0 }).catch(() => undefined);
  const order = result?.error ? undefined : result?.data;
  if (!order?.invoice) {
    const inaccessible = result?.error?.type === "validation" || [400, 401, 403, 404].includes(result?.error?.status ?? 0);
    return <OrderUnavailable message={inaccessible ? "سفارشی با این پیوند پیدا نشد." : "دریافت سفارش ممکن نشد. کمی بعد دوباره تلاش کنید."} />;
  }

  const invoice = order.invoice;
  const items = invoice.invoiceItems ?? [];
  const shipping = (invoice.shippingItems ?? []).flatMap(item => {
    const rate = item?.rate;
    return rate && typeof rate === "object" && !Array.isArray(rate) && typeof rate.name === "string" && rate.name.trim()
      ? [rate.name] : [];
  });
  const charges = [
    { label: "جمع کالاها", amount: invoice.itemsTotalRawPrice },
    { label: "هزینهٔ ارسال", amount: invoice.shippingTotal },
    { label: "تخفیف", amount: invoice.discountTotal },
    { label: "اعتبار", amount: invoice.creditTotal },
    { label: "مالیات", amount: invoice.vat },
  ].filter((row): row is { label: string; amount: number } => typeof row.amount === "number" && Number.isFinite(row.amount));
  const total = invoice.finalTotal ?? invoice.netTotal;

  return <>
    <h1>جزئیات سفارش</h1>
    <p>شمارهٔ سفارش <strong><bdi>{order.orderNumber || order.id}</bdi></strong></p>
    <div className="order-grid">
      <section className="order-panel" aria-labelledby="order-items">
        <h2 id="order-items">کالاهای سفارش</h2>
        {items.length > 0 ? <ul className="order-items">{items.map((item, index) => {
          const href = localProductHref(item.url);
          const attributes = (item.attributes ?? []).map(attribute => `${attribute.name}: ${attributeValue(attribute)}`).join("، ");
          return <li key={item.id ?? index}>
            <div>
              <strong>{href ? <Link href={href}><bdi>{item.name}</bdi></Link> : <bdi>{item.name}</bdi>}</strong>
              {attributes && <p><bdi>{attributes}</bdi></p>}
              {Number.isFinite(item.quantity) && <p>{number.format(item.quantity)} عدد{Number.isFinite(item.unitPrice) ? ` · ${money(item.unitPrice)}` : ""}</p>}
            </div>
            {Number.isFinite(item.lineTotal) && <bdi>{money(item.lineTotal)}</bdi>}
          </li>;
        })}</ul> : <p>جزئیات کالاهای این سفارش در دسترس نیست.</p>}
      </section>
      <section className="order-panel" aria-labelledby="order-summary">
        <h2 id="order-summary">خلاصهٔ سفارش</h2>
        {shipping.length > 0 && <p>روش ارسال: {shipping.join("، ")}</p>}
        <dl className="order-totals">
          {charges.map(({ label, amount }) => <div key={label}><dt>{label}</dt><dd>{money(amount)}</dd></div>)}
          {total !== undefined && Number.isFinite(total) && <div className="order-total"><dt>مبلغ نهایی</dt><dd>{money(total)}</dd></div>}
        </dl>
      </section>
    </div>
    <div className="review-actions order-continue">
      <ContinueShopping />
      {client && <Suspense fallback={null}><OrderReviewAction client={client} identifier={order.orderIdentifier} /></Suspense>}
    </div>
  </>;
}

async function OrderReviewAction({ client, identifier }: { client: SazitoClient; identifier?: string }) {
  const href = await getOrderReviewUrl(client, identifier);
  return href ? <Button className="shop-pill" variant="outline" asChild>
    <a href={href} target="_blank" rel="noopener noreferrer">ثبت دیدگاه</a>
  </Button> : null;
}

function ContinueShopping() {
  return <Button className="primary-button" asChild><Link href="/#collection">بازگشت به فروشگاه<Icon name="arrow" size={18} /></Link></Button>;
}

function OrderUnavailable({ message }: { message: string }) {
  return <div className="content-state"><h1>جزئیات سفارش</h1><p>{message}</p><div className="order-continue"><ContinueShopping /></div></div>;
}
