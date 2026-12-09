"use client";

import Image from "next/image";
import type { MenuItem } from "@sazito/client-sdk";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { StoreHeader, StoreFooter } from "./store-chrome";
import { Icon, ProductPhoto } from "./ui";
import { railPosition, railScrollTarget } from "./lib/rtl-scroll";

export type CatalogProduct = {
  id: number; name: string; href?: string; image?: { src: string; alt?: string }; category?: string;
  price?: number; originalPrice?: number; varies: boolean; soldOut: boolean;
};
type SortOrder = "newest" | "price-asc" | "price-desc" | "name";
const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });

export function Shop({ products, name = "پالس", storeUrl, loading = false, error, total, menu }: {
  menu?: MenuItem[]; products: CatalogProduct[]; name?: string; storeUrl?: string; loading?: boolean; error?: string; total?: number;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [tab, setTab] = useState("همه محصولات");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const productRail = useRef<HTMLUListElement>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [guide, setGuide] = useState("shopping");
  const [railControls, setRailControls] = useState({ previous: false, next: false });
  const categories = [...new Set(products.map(p => p.category).filter((c): c is string => !!c))];
  const tabs = ["همه محصولات", ...categories, "تخفیف‌دارها"];

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem("khaneh-favorites") || "[]");
        if (Array.isArray(stored) && stored.every(id => typeof id === "number")) setFavorites(stored);
      } catch { /* Storage is optional. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function toggleFavorite(id: number) {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    setFavorites(next);
    try { localStorage.setItem("khaneh-favorites", JSON.stringify(next)); } catch { /* Keep in-memory state. */ }
  }
  function goToCollection(nextTab = "همه محصولات") {
    setTab(nextTab); setFavoritesOnly(false); setQuery(""); setOnlyAvailable(false); setSort("newest");
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  }
  const results = products.filter(p => normalizeSearch(p.name).includes(normalizeSearch(query.trim()))
    && (!onlyAvailable || !p.soldOut)
    && (!favoritesOnly || favorites.includes(p.id))
    && (tab === "همه محصولات" || (tab === "تخفیف‌دارها" ? isDiscounted(p) : p.category === tab)));
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name, "fa"));
  if (sort === "price-asc" || sort === "price-desc") results.sort((a, b) => {
    if (a.price === undefined) return b.price === undefined ? 0 : 1;
    if (b.price === undefined) return -1;
    return sort === "price-asc" ? a.price - b.price : b.price - a.price;
  });

  useEffect(() => {
    const rail = productRail.current;
    if (!rail) return;
    const update = () => {
      const { position, max } = railPosition({ direction: getComputedStyle(rail).direction, scrollLeft: rail.scrollLeft, scrollWidth: rail.scrollWidth, clientWidth: rail.clientWidth });
      const next = { previous: position > 1, next: position < max - 1 };
      setRailControls(current => current.previous === next.previous && current.next === next.next ? current : next);
    };
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    rail.addEventListener("scroll", update, { passive: true });
    const frame = requestAnimationFrame(update);
    return () => { observer.disconnect(); rail.removeEventListener("scroll", update); cancelAnimationFrame(frame); };
  }, [results.length, showAll, loading]);

  function scrollProducts(step: "next" | "previous") {
    const rail = productRail.current;
    if (!rail) return;
    const left = railScrollTarget({ direction: getComputedStyle(rail).direction, scrollLeft: rail.scrollLeft, scrollWidth: rail.scrollWidth, clientWidth: rail.clientWidth }, step);
    rail.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <>
    <a className="skip-link" href="#collection">رفتن به محصولات</a>
    <StoreHeader homepage menu={menu} name={name} storeUrl={storeUrl} favoritesCount={favorites.length} favoritesActive={favoritesOnly}
      onShop={() => goToCollection()} onOffers={() => goToCollection("تخفیف‌دارها")}
      onSearch={() => { setShowFilters(true); goToCollection(); requestAnimationFrame(() => searchInput.current?.focus({ preventScroll: true })); }}
      onFavorites={() => { setFavoritesOnly(!favoritesOnly); setTab("همه محصولات"); setQuery(""); setOnlyAvailable(false); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }} />
    <main className="retail-home">
      <section className="campaign-hero" aria-labelledby="hero-title">
        <Image className="hero-image" src="/images/track-campaign-hero.webp" alt="دونده‌ای با ژاکت ورزشی قرمز در پیست دو" fill unoptimized loading="eager" sizes="100vw" />
        <div className="hero-shade" />
        <div className="hero-content"><h1 id="hero-title">برای تکرار بعدی.</h1><p>کالکشن جدید. همراهِ هر قدمی که جلوتر می‌روی.</p><div className="hero-buttons"><a className="primary-button button-white" href="#collection">همین حالا خرید کن</a><a className="primary-button button-white" href="#campaigns">کالکشن را کشف کن</a></div></div>
      </section>
      <section className="shell collection" id="collection" aria-labelledby="collection-title">
        <div className="section-heading"><div><h2 id="collection-title">{favoritesOnly ? "علاقه‌مندی‌های تو" : "تازه رسیده‌ها"}</h2></div><div className="shelf-actions"><button className="underlined-link" onClick={() => setShowAll(!showAll)}>{showAll ? "نمایش ردیفی" : "مشاهده همه"}</button><button className="shelf-filter" aria-expanded={showFilters} aria-controls="collection-refinements" onClick={() => setShowFilters(!showFilters)}><Icon name="filter" size={16} />فیلترها</button>{!showAll && results.length > 1 && <div className="rail-arrows"><button aria-label="محصولات قبلی" disabled={!railControls.previous} onClick={() => scrollProducts("previous")}><Icon name="chevron-previous" size={15} /></button><button aria-label="محصولات بعدی" disabled={!railControls.next} onClick={() => scrollProducts("next")}><Icon name="chevron-next" size={15} /></button></div>}</div></div>
        <div className="collection-tabs" role="group" aria-label="دسته‌بندی محصولات">{tabs.map(t => <button key={t} className={tab === t ? "selected" : ""} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
        {showFilters && <div id="collection-refinements" className="collection-refinements"><div className="catalog-toolbar"><label className="catalog-search"><Icon name="search" size={18} /><input ref={searchInput} aria-label="جستجو در محصولات" type="search" placeholder="جستجو در محصولات" value={query} onChange={e => setQuery(e.target.value)} /></label><div className="toolbar-filters"><label className="stock-filter"><input type="checkbox" checked={onlyAvailable} onChange={e => setOnlyAvailable(e.target.checked)} /><span>فقط موجودها</span></label><label className="sort-label"><Icon name="filter" size={17} /><select aria-label="مرتب‌سازی محصولات" value={sort} onChange={e => setSort(e.target.value as SortOrder)}><option value="newest">جدیدترین</option><option value="price-asc">ارزان‌ترین</option><option value="price-desc">گران‌ترین</option><option value="name">نام محصول</option></select></label></div></div></div>}
        <div className="results-line"><span role="status">{loading ? "در حال دریافت محصولات…" : `${number.format(results.length)} محصول${total && total > products.length ? ` از ${number.format(total)} محصول فروشگاه` : ""}`}</span>{favoritesOnly && <button onClick={() => setFavoritesOnly(false)}>نمایش همه محصولات ×</button>}</div>
        <div id="catalog-products">
          {loading ? <div className="catalog-grid" aria-busy="true">{[1, 2, 3, 4].map(n => <div key={n} className="skeleton" />)}</div>
            : error ? <div className="empty-state" role="alert"><Icon name="box" size={36} /><h3>دریافت محصولات ممکن نشد</h3><p>{error}</p><button className="primary-button" onClick={() => window.location.reload()}>تلاش دوباره<Icon name="arrow" /></button></div>
            : results.length ? <ul ref={productRail} className={`catalog-grid ${showAll ? "catalog-expanded" : "product-rail"}`} aria-label="محصولات فروشگاه">{results.map(product => <li key={product.id} className="product-card">
              <div className="card-media">
                {product.href ? <Link className="photo-link" href={product.href} aria-label={`جزئیات ${product.name}`}><ProductPhoto image={product.image} name={product.name} /><span className="quick-shop">مشاهده محصول<Icon name="arrow" size={17} /></span></Link> : <ProductPhoto image={product.image} name={product.name} />}
                <button className={`favorite-button ${favorites.includes(product.id) ? "saved" : ""}`} aria-label={`${favorites.includes(product.id) ? "حذف از" : "افزودن به"} علاقه‌مندی‌ها: ${product.name}`} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Icon name="heart" size={20} /></button>
                {product.soldOut ? <span className="product-badge">ناموجود</span> : isDiscounted(product) ? <span className="product-badge discount">{number.format(Math.round((1 - product.price! / product.originalPrice!) * 100))}٪ تخفیف</span> : <span className="product-badge">جدید</span>}
              </div>
              <div className="card-details"><span className="product-category"><bdi>{product.category || "کالکشن جدید"}</bdi></span><h3>{product.href ? <Link href={product.href}><bdi>{product.name}</bdi></Link> : <bdi>{product.name}</bdi>}</h3><Price product={product} /></div>
            </li>)}</ul>
              : <div className="empty-state"><Icon name={favoritesOnly ? "heart" : "search"} size={36} /><h3>{products.length === 0 ? "هنوز محصولی در فروشگاه منتشر نشده است" : favoritesOnly ? "هنوز محصولی ذخیره نکرده‌ای" : "محصولی با این مشخصات پیدا نشد"}</h3><p>{products.length === 0 ? "محصولات فعال‌شده در پنل سازیتو، پس از انتشار در این بخش نمایش داده می‌شوند." : "فیلترها را تغییر بده و دوباره جستجو کن."}</p><button className="underlined-link" onClick={() => { setQuery(""); setTab("همه محصولات"); setOnlyAvailable(false); setFavoritesOnly(false); }}>نمایش همه محصولات<Icon name="arrow" size={17} /></button></div>}
        </div>
        {total !== undefined && total > products.length && storeUrl && <a className="primary-button more-link" href={storeUrl}>همه محصولات در فروشگاه<Icon name="arrow" size={18} /></a>}
      </section>
      <section className="shell training-collections" id="campaigns" aria-labelledby="campaigns-title">
        <div className="section-heading"><h2 id="campaigns-title">کالکشن خودت را پیدا کن.</h2><a className="underlined-link" href="#collection">همه محصولات</a></div>
        <div className="training-grid">{[
          { title: "برای تمرین", subtitle: "از اولین ست تا آخرین تکرار", image: "/images/collection-training.webp", action: () => goToCollection() },
          { title: "برای هر روز", subtitle: "همراه ریتم زندگی تو", image: "/images/collection-everyday.webp", action: () => goToCollection() },
          { title: "جدیدترین‌ها", subtitle: "انتخاب بعدی‌ات اینجاست", image: "/images/collection-new.webp", action: () => { setSort("newest"); goToCollection(); } },
          { title: "پیشنهاد ویژه", subtitle: "انتخاب‌های بهتر، قیمت‌های کمتر", image: "/images/collection-offers.webp", action: () => goToCollection("تخفیف‌دارها") },
        ].map(tile => <button className="training-tile" key={tile.title} onClick={tile.action}><span className="training-photo"><Image src={tile.image} alt="" fill unoptimized sizes="(max-width:600px) 70vw,25vw" /></span><span className="training-caption"><strong>{tile.title}</strong><span>{tile.subtitle}</span><span className="tile-link">خرید کن<Icon name="arrow" size={16} /></span></span></button>)}</div>
      </section>
      <section className="secondary-campaign" aria-labelledby="everyday-title"><Image src="/images/training-campaign.webp" alt="پوشاک ورزشی برای تمرین روزانه" fill unoptimized sizes="100vw" /><div><span>از باشگاه تا هر جای دیگر.</span><h2 id="everyday-title">با ریتم خودت.<br />با استایل خودت.</h2><p>چیزهایی که برای حرکت بعدی لازم داری.</p><a href="#collection" className="primary-button button-white">کشف کالکشن</a></div></section>
      <section className="shell shopping-guides" id="about" aria-labelledby="guides-title"><div className="section-heading"><h2 id="guides-title">هنوز چیزهای بیشتری هست…</h2></div><div className="guide-tabs" role="group" aria-label="راهنماهای فروشگاه">{[{ id: "shopping", title: "راهنمای خرید" }, { id: "fit", title: "انتخاب سایز" }, { id: "care", title: "نگهداری لباس" }].map(tab => <button key={tab.id} className={guide === tab.id ? "active" : ""} aria-pressed={guide === tab.id} onClick={() => setGuide(tab.id)}>{tab.title}</button>)}</div><div className="guide-grid">{guideContent[guide].map((item, index) => <article className="guide-card" key={item.title}><div className={`guide-card-image guide-image-${index}`}><Image src={index === 1 ? "/images/everyday-training.jpg" : "/images/training-campaign.webp"} alt="" fill unoptimized sizes="(max-width:600px) 80vw,33vw" /></div><h3>{item.title}</h3><p>{item.text}</p><a className="underlined-link" href="#footer-help">اطلاعات بیشتر<Icon name="arrow" size={14} /></a></article>)}</div></section>
      <section className="home-brand-story shell"><h2>برای هر شروعی، برای هر روزی.</h2><p>از تمرین‌های سخت تا روزهای استراحت، انتخاب‌هایی برای همراهی با سبک زندگی تو. محصولات را ببین، جزئیات را مقایسه کن و انتخاب بعدی‌ات را پیدا کن.</p></section>
    </main>
    <StoreFooter retail name={name} storeUrl={storeUrl} />
  </>;
}

function Price({ product }: { product: CatalogProduct }) {
  return <div className="price-row">{product.price !== undefined ? <><span className="product-price">{product.varies && <small>از </small>}<strong><bdi dir="ltr">{number.format(product.price)}</bdi></strong><small>تومان</small></span>{isDiscounted(product) && <del><bdi dir="ltr">{number.format(product.originalPrice!)}</bdi></del>}</> : <span className="product-category">قیمت در فروشگاه</span>}</div>;
}
function isDiscounted(p: CatalogProduct) { return !p.varies && p.price !== undefined && p.originalPrice !== undefined && p.originalPrice > p.price; }
function normalizeSearch(text: string) { return text.normalize("NFKC").toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u064b-\u065f]/g, ""); }

const guideContent: Record<string, { title: string; text: string }[]> = {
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
