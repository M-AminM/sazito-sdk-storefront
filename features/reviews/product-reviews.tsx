"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { number } from "@/features/catalog/filters";
import { ReviewTotal, Stars } from "./review-rating";
import type { ProductReviewsPage } from "./review-data";

const dates = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" });
const recommendations = {
  RECOMMENDED: "خرید این محصول را پیشنهاد می‌کنم",
  NEUTRAL: "نظر خنثی",
  "NOT-RECOMMENDED": "خرید این محصول را پیشنهاد نمی‌کنم",
  NONE: "",
};

export function ProductReviews({ productId, initial }: { productId: number; initial: ProductReviewsPage | null }) {
  const [data, setData] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(!initial);
  const [requestedPage, setRequestedPage] = useState(initial?.page ?? 1);

  async function load(page: number) {
    if (pending) return;
    setRequestedPage(page);
    setPending(true);
    setError(false);
    try {
      const response = await fetch(`/api/product-reviews/${productId}?page=${page}`);
      if (!response.ok) throw new Error("Reviews unavailable");
      setData(await response.json() as ProductReviewsPage);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return <section className="product-reviews" id="product-reviews" aria-labelledby="product-reviews-title">
    <div className="product-reviews-heading">
      <h2 id="product-reviews-title">دیدگاه خریداران</h2>
      {data && data.total > 0 && <div className="product-rating"><Stars rate={data.average} /><ReviewTotal average={data.average} total={data.total} /></div>}
    </div>
    <p className="review-note">برای ثبت دیدگاه، پیوند ثبت دیدگاه را در صفحهٔ جزئیات سفارش خود باز کنید.</p>
    {error && <div className="review-actions" role="alert">
      <span>دریافت دیدگاه‌ها ممکن نشد.</span><Button variant="outline" type="button" onClick={() => load(requestedPage)}>تلاش دوباره</Button>
    </div>}
    {pending && <p className="review-note" role="status">در حال دریافت دیدگاه‌ها…</p>}
    {data && !data.items.length && <p className="review-note">هنوز دیدگاهی برای نمایش وجود ندارد.</p>}
    {data && data.items.length > 0 && <ul className="review-list" aria-busy={pending}>
      {data.items.map((item, index) => {
        const date = new Date(item.date);
        return <li key={`${data.page}-${index}`} className="review-card">
          <div className="review-card-heading">
            <div className="product-rating">
              <strong>{item.name || "کاربر ناشناس"}</strong>
              {item.owner && <Badge variant="outline">خریدار محصول</Badge>}
            </div>
            <Stars rate={item.rate} />
          </div>
          {Number.isFinite(date.getTime()) && <time className="review-note" dateTime={date.toISOString()}>{dates.format(date)}</time>}
          {recommendations[item.recommendation] && <p className="review-recommendation">{recommendations[item.recommendation]}</p>}
          {item.text && <p className="review-text">{item.text}</p>}
          {item.pros.length > 0 && <p className="review-note"><strong>نقاط قوت </strong>{item.pros.join("، ")}</p>}
          {item.cons.length > 0 && <p className="review-note"><strong>نقاط ضعف </strong>{item.cons.join("، ")}</p>}
          {item.photos.length > 0 && <div className="review-photos">
            {item.photos.map((src, photo) => <a key={`${src}-${photo}`} href={src} target="_blank" rel="noopener noreferrer">
              <Image src={src} alt={`تصویر دیدگاه ${number.format(photo + 1)}`} width={72} height={72} unoptimized referrerPolicy="no-referrer" />
            </a>)}
          </div>}
        </li>;
      })}
    </ul>}
    {data && data.lastPage > 1 && <nav className="content-pagination review-actions" aria-label="صفحه‌بندی دیدگاه‌ها">
      <Button variant="outline" type="button" disabled={pending || data.page === 1} onClick={() => load(data.page - 1)}>صفحهٔ قبل</Button>
      <span>صفحهٔ {number.format(data.page)} از {number.format(data.lastPage)}</span>
      <Button variant="outline" type="button" disabled={pending || data.page >= data.lastPage} onClick={() => load(data.page + 1)}>صفحهٔ بعد</Button>
    </nav>}
  </section>;
}
