"use client";

import Link from "next/link";
import type { MenuItem } from "@sazito/client-sdk";
import Image from "next/image";
import { useRef, useState } from "react";
import { useCheckoutClient } from "./checkout-provider";
import { BrandMark, Icon } from "./ui";

export function StoreHeader({ name = "پالس", storeUrl, onSearch, onFavorites, favoritesCount = 0, favoritesActive = false, onShop, onOffers, homepage = false, menu = [] }: {
  menu?: MenuItem[]; homepage?: boolean; name?: string; storeUrl?: string; onSearch?: () => void; onFavorites?: () => void;
  favoritesCount?: number; favoritesActive?: boolean; onShop?: () => void; onOffers?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const desktopMenuButton = useRef<HTMLButtonElement>(null);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const checkoutClient = useCheckoutClient();
  const panelMenu = menu.length > 0;
  return <>
    <div className="utility-bar"><div><a href="#footer-help">راهنمای خرید</a><span /> <a href="#footer-help">پشتیبانی و سوالات متداول</a></div><span>ایران / فارسی</span></div>
    <header className={`store-header ${homepage ? "home-header" : ""}`} id="top" onMouseLeave={() => { if (!panelMenu) setMegaOpen(false); }} onKeyDown={event => {
      if (event.key !== "Escape") return;
      if (megaOpen) desktopMenuButton.current?.focus();
      if (menuOpen) mobileMenuButton.current?.focus();
      setMegaOpen(false);
      setMenuOpen(false);
    }}>
      <div className="header-inner">
        <button ref={mobileMenuButton} className="icon-button mobile-menu" aria-label="منوی اصلی" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? "close" : "menu"} /></button>
        <nav className="desktop-nav" aria-label="منوی اصلی">
          {panelMenu ? <button ref={desktopMenuButton} aria-expanded={megaOpen} aria-controls="shop-mega-menu" onClick={() => setMegaOpen(!megaOpen)}>منوی فروشگاه<Icon name="chevron-down" size={10} /></button> : homepage ? <button ref={desktopMenuButton} aria-expanded={megaOpen} aria-controls="shop-mega-menu" onMouseEnter={() => setMegaOpen(true)} onClick={() => setMegaOpen(!megaOpen)}>فروشگاه<Icon name="chevron-down" size={10} /></button> : onShop ? <button onClick={onShop}>همه محصولات</button> : <Link href="/#collection">همه محصولات</Link>}
          {panelMenu && megaOpen && <div className="mega-menu panel-mega-menu" id="shop-mega-menu"><MenuTree items={menu} close={() => setMegaOpen(false)} /></div>}
          {!panelMenu && (homepage && onShop ? <button onClick={onShop}>جدیدترین‌ها</button> : <Link href="/#collection">جدیدترین‌ها</Link>)}
          {!panelMenu && <Link href="/#campaigns">کالکشن‌ها</Link>}
          {!panelMenu && (onOffers ? <button className="nav-sale" onClick={onOffers}>پیشنهادهای ویژه</button> : <Link className="nav-sale" href="/#collection">پیشنهادهای ویژه</Link>)}
          <Link href="/blog">وبلاگ</Link>
        </nav>
        <Link className="brand" href="/" aria-label={`${name}، صفحه اصلی`}><BrandMark /><bdi>{name}</bdi></Link>
        <div className="header-actions">
          {onSearch ? <button className="header-search" onClick={onSearch}><span>جستجو</span><Icon name="search" size={19} /></button> : <Link href="/#collection" className="icon-button" aria-label="جستجوی محصولات"><Icon name="search" /></Link>}
          {onFavorites && <button className={`icon-button ${favoritesActive ? "chosen" : ""}`} aria-label={`علاقه‌مندی‌ها، ${new Intl.NumberFormat("fa-IR").format(favoritesCount)} محصول`} aria-pressed={favoritesActive} onClick={onFavorites}><Icon name="heart" />{favoritesCount > 0 && <span className="counter">{new Intl.NumberFormat("fa-IR").format(favoritesCount)}</span>}</button>}
          {checkoutClient ? <Link href="/checkout" className="icon-button" aria-label="سبد خرید"><Icon name="bag" /></Link> : storeUrl && <a href={storeUrl} className="icon-button" aria-label="ورود به فروشگاه اصلی"><Icon name="bag" /></a>}
        </div>
      </div>
      {homepage && !panelMenu && megaOpen && <div className="mega-menu" id="shop-mega-menu"><div className="mega-menu-inner"><div><h2>کشف محصولات</h2><button onClick={() => { onShop?.(); setMegaOpen(false); }}>همه محصولات</button><button onClick={() => { onShop?.(); setMegaOpen(false); }}>تازه رسیده‌ها</button><button onClick={() => { onOffers?.(); setMegaOpen(false); }}>پیشنهادهای ویژه</button></div><div><h2>برای تو</h2><a href="#campaigns" onClick={() => setMegaOpen(false)}>کشف کالکشن‌ها</a><button onClick={() => { onFavorites?.(); setMegaOpen(false); }}>علاقه‌مندی‌های من</button><a href="#about" onClick={() => setMegaOpen(false)}>راهنمای انتخاب</a></div><div><h2>قبل از خرید</h2><a href="#about" onClick={() => setMegaOpen(false)}>راهنمای سایز</a><a href="#footer-help" onClick={() => setMegaOpen(false)}>ارسال و پرداخت</a><a href="#footer-help" onClick={() => setMegaOpen(false)}>سوالات متداول</a></div><a className="mega-feature" href="#campaigns" onClick={() => setMegaOpen(false)}><Image src="/images/training-campaign.webp" alt="" fill unoptimized sizes="300px" /><span>کالکشن جدید<Icon name="arrow" size={17} /></span></a></div></div>}
      {menuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="منوی موبایل">
        {panelMenu ? <MenuTree items={menu} close={() => setMenuOpen(false)} /> : <>
          <Link onClick={() => setMenuOpen(false)} href="/#collection">همه محصولات<Icon name="arrow" size={18} /></Link>
          <Link onClick={() => setMenuOpen(false)} href="/#collection">جدیدترین‌ها</Link>
          <Link onClick={() => setMenuOpen(false)} href="/#campaigns">کالکشن‌ها</Link>
          <a onClick={() => setMenuOpen(false)} href="#footer-help">راهنمای خرید</a>
        </>}
        <Link onClick={() => setMenuOpen(false)} href="/blog">وبلاگ</Link>
      </nav>}
    </header>
    <div className="announcement"><span>برای هر شروع. برای هر تکرار. برای نسخه‌ی قوی‌تر تو.</span><Icon name="bolt" size={13} /></div>
  </>;
}

function MenuTree({ items, close }: { items: MenuItem[]; close: () => void }) {
  return <ul className="panel-menu-tree">
    {items.map((item, index) => <li key={`${item.name}-${index}`}>
      {item.url.startsWith("/") ? <Link href={item.url} prefetch={false} onClick={close}>{item.name}</Link>
        : item.url ? <a href={item.url} onClick={close}>{item.name}</a> : <span>{item.name}</span>}
      {item.children.length > 0 && <MenuTree items={item.children} close={close} />}
    </li>)}
  </ul>;
}

export function StoreFooter({ name = "پالس", storeUrl, retail = false }: { name?: string; storeUrl?: string; retail?: boolean }) {
  return <footer className={`site-footer ${retail ? "retail-footer" : ""}`} id="footer-help">
    <div className="footer-content shell">
      <div className="footer-brand-block"><Link className="brand" href="/"><BrandMark /><bdi>{name}</bdi></Link><h2>هر روز،<br />یک قدم جلوتر.</h2><p>برای آن‌هایی که ادامه می‌دهند.</p></div>
      <div className="footer-links"><h3>کشف کن</h3><Link href="/#collection">همه محصولات</Link><Link href="/#collection">جدیدترین‌ها</Link><Link href="/#campaigns">کالکشن‌ها</Link>{storeUrl && <a href={storeUrl}>فروشگاه اصلی ↗</a>}</div>
      <div className="footer-help"><h3>کنارت هستیم</h3><details><summary>چطور سفارش بدهم؟</summary><p>مدل و تعداد را انتخاب کن. دکمهٔ خرید در صفحهٔ محصول تو را به سبد یا فروشگاه عرضه‌کننده هدایت می‌کند.</p></details><details><summary>ارسال و پرداخت</summary><p>هزینه و روش ارسال و گزینه‌های پرداخت پیش از ثبت نهایی سفارش نمایش داده می‌شود.</p></details><details><summary>شرایط بازگشت محصول</summary><p>قبل از ثبت سفارش، شرایط بازگشت و تعویض را در فروشگاه عرضه‌کننده بررسی کن.</p></details></div>
    </div>
    <div className="footer-statement" aria-hidden="true" dir="ltr">KEEP SHOWING UP.</div>
    <div className="footer-bottom shell"><span>تمام حقوق برای <bdi>{name}</bdi> محفوظ است.</span><span>فارسی / ایران</span><a href="https://sazito.com" target="_blank" rel="noreferrer">ساخته‌شده با سازیتو ↗</a></div>
  </footer>;
}
