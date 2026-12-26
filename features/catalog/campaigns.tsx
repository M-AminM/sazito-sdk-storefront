"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/storefront/product-media";
import { Button } from "@/components/ui/button";
import type { CatalogGroup } from "./filters";

const collections = [
  { title: "برای تمرین", subtitle: "از اولین ست تا آخرین تکرار", image: "/images/collection-training.webp", group: "lift" },
  { title: "برای هر روز", subtitle: "همراه ریتم زندگی تو", image: "/images/collection-everyday.webp", group: "rest" },
  { title: "جدیدترین‌ها", subtitle: "انتخاب بعدی‌ات اینجاست", image: "/images/collection-new.webp", group: "all" },
  { title: "پیشنهاد ویژه", subtitle: "انتخاب‌های بهتر، قیمت‌های کمتر", image: "/images/collection-offers.webp", group: "sale" },
] as const;

export function Campaigns({ onBrowse }: { onBrowse: (group: CatalogGroup) => void }) {
  return <>
    <section className="shell training-collections" id="campaigns" aria-labelledby="campaigns-title">
      <div className="section-heading"><h2 id="campaigns-title">کالکشن خودت را پیدا کن.</h2><a className="underlined-link" href="#collection">همه محصولات</a></div>
      <div className="training-grid">{collections.map(tile => {
        const content = <>
          <span className="training-photo"><Image src={tile.image} alt="" fill unoptimized sizes="(max-width: 600px) 70vw, 25vw" /></span>
          <span className="training-caption"><strong>{tile.title}</strong><span>{tile.subtitle}</span>
            <span className="tile-link">خرید کن<Icon name="arrow" size={16} /></span>
          </span>
        </>;
        return tile.group === "sale"
          ? <Link className="training-tile" href="/offers" key={tile.title}>{content}</Link>
          : <button type="button" className="training-tile" key={tile.title} onClick={() => onBrowse(tile.group)}>{content}</button>;
      })}</div>
    </section>
    <section className="secondary-campaign" aria-labelledby="everyday-title">
      <Image src="/images/training-campaign.webp" alt="پوشاک ورزشی برای تمرین روزانه" fill unoptimized sizes="100vw" />
      <div><span>از باشگاه تا هر جای دیگر.</span><h2 id="everyday-title">با ریتم خودت.<br />با استایل خودت.</h2>
        <p>چیزهایی که برای حرکت بعدی لازم داری.</p>
        <Button asChild className="primary-button button-white"><a href="#collection">کشف کالکشن</a></Button>
      </div>
    </section>
  </>;
}

export function ShoppingGuides({ onSize }: { onSize: () => void }) {
  const [guide, setGuide] = useState<keyof typeof guideContent>("shopping");
  return <>
    <section className="shell shopping-guides" id="about" aria-labelledby="guides-title">
      <div className="section-heading"><h2 id="guides-title">هنوز چیزهای بیشتری هست…</h2></div>
      <div className="guide-tabs" role="group" aria-label="راهنماهای فروشگاه">
        {([{ id: "shopping", title: "راهنمای خرید" }, { id: "fit", title: "انتخاب سایز" }, { id: "care", title: "نگهداری لباس" }] as const)
          .map(tab => <button key={tab.id} className={guide === tab.id ? "active" : ""} aria-pressed={guide === tab.id} onClick={() => setGuide(tab.id)}>
            {tab.title}
          </button>)}
      </div>
      <div className="guide-grid">{guideContent[guide].map((item, index) => <article className="guide-card" key={item.title}>
        <div className={`guide-card-image guide-image-${index}`}><Image src={index === 1 ? "/images/everyday-training.jpg" : "/images/training-campaign.webp"}
          alt="" fill unoptimized sizes="(max-width: 600px) 80vw, 33vw" /></div>
        <h3>{item.title}</h3><p>{item.text}</p>
        {guide === "fit" ? <button className="underlined-link" aria-haspopup="dialog" onClick={onSize}>باز کردن سایزیاب<Icon name="arrow" size={14} /></button>
          : <a className="underlined-link" href="#footer-help">اطلاعات بیشتر<Icon name="arrow" size={14} /></a>}
      </article>)}</div>
    </section>
    <section className="home-brand-story shell"><h2>برای هر شروعی، برای هر روزی.</h2>
      <p>از تمرین‌های سخت تا روزهای استراحت، انتخاب‌هایی برای همراهی با سبک زندگی تو. محصولات را ببین، جزئیات را مقایسه کن و انتخاب بعدی‌ات را پیدا کن.</p>
    </section>
  </>;
}
const guideContent = {
  shopping: [
    { title: "انتخاب بعدی تو از اینجا شروع می‌شود", text: "محصولات تازه را مرور کن و با فیلترهای موجودی و قیمت، انتخابت را محدود کن." },
    { title: "قبل از خرید، دقیق‌تر نگاه کن", text: "تصاویر، مدل‌های موجود و مشخصات هر محصول را در صفحه‌ی جزئیات بررسی کن." },
    { title: "ساده انتخاب کن، مطمئن سفارش بده", text: "مدل، تعداد، اطلاعات ارسال و پرداخت را در فروشگاه اصلی نهایی کن." },
  ],
  fit: [
    { title: "اندازه‌ی مناسب خودت را پیدا کن", text: "اندازه‌های بدنت را با جدول سایز محصول در فروشگاه اصلی مقایسه کن." },
    { title: "فیت دلخواهت را بشناس", text: "فرم آزاد یا جذب؟ توضیحات و تصاویر محصول کمک می‌کنند انتخاب راحت‌تری داشته باشی." },
    { title: "جزئیات هر مدل مهم است", text: "سایزبندی ممکن است بین مدل‌ها متفاوت باشد. راهنمای همان محصول را بررسی کن." },
  ],
  care: [
    { title: "لباس تمرینت را بهتر نگه دار", text: "دستور شستشو روی برچسب لباس را بخوان و مطابق همان عمل کن." },
    { title: "از جنس لباس مراقبت کن", text: "لباس‌های هم‌رنگ را با هم بشوی و شوینده‌ی مناسب پارچه انتخاب کن." },
    { title: "آماده‌ی تمرین بعدی", text: "بعد از تمرین، لباس را در فضای مناسب خشک کن و راهنمای نگهداری محصول را دنبال کن." },
  ],
};
