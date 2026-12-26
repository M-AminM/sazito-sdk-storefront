"use client";

import Link from "next/link";
import type { MenuItem } from "@sazito/client-sdk";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/checkout/checkout-provider";
import { useFavorites } from "@/features/catalog/favorites";
import { number } from "@/features/catalog/filters";
import { StoreSearch } from "@/features/catalog/store-search";
import { toolHref } from "@/features/catalog/tool-links";
import { ThemeToggle } from "./theme-toggle";
import { BrandMark, Icon } from "./product-media";

const storeName = "پالس";

export function StoreHeader({ favoritesActive = false, offersActive = false, onShop, homepage = false, menu = [] }: {
  menu?: MenuItem[]; homepage?: boolean;
  favoritesActive?: boolean; offersActive?: boolean; onShop?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaState, setMegaOpen] = useState<boolean | "hover">(false);
  const megaOpen = Boolean(megaState);
  const desktopMenuButton = useRef<HTMLButtonElement>(null);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const { count: cartCount } = useCart();
  const favoriteCount = useFavorites().length;
  const panelMenu = menu.length > 0;
  return <>
    <div className="utility-bar"><div><a href="#footer-help">راهنمای خرید</a><span /> <a href="#footer-help">پشتیبانی و سوالات متداول</a></div><span>ایران / فارسی</span></div>
    <header className={`store-header ${homepage ? "home-header" : ""}`} id="top" onKeyDown={event => {
      if (event.key !== "Escape") return;
      if (megaOpen) desktopMenuButton.current?.focus();
      if (menuOpen) mobileMenuButton.current?.focus();
      setMegaOpen(false);
      setMenuOpen(false);
    }}>
      <div className="header-inner">
        <Button variant="ghost" size="icon" ref={mobileMenuButton} className="icon-button mobile-menu" aria-label="منوی اصلی" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? "close" : "menu"} /></Button>
        <nav className="desktop-nav" aria-label="منوی اصلی">
          {panelMenu || homepage ? <div className="shop-menu"
            onPointerLeave={event => {
              const focus = document.activeElement;
              if (event.pointerType === "mouse" && !(focus && focus !== desktopMenuButton.current && event.currentTarget.contains(focus))) {
                setMegaOpen(false);
              }
            }}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setMegaOpen(false);
            }}>
            <button type="button" ref={desktopMenuButton} aria-expanded={megaOpen} aria-controls="shop-mega-menu"
              onPointerEnter={event => { if (event.pointerType === "mouse") setMegaOpen(open => open || "hover"); }}
              onClick={() => setMegaOpen(open => open !== true)}>
              {panelMenu ? "منوی فروشگاه" : "فروشگاه"}<Icon name="chevron-down" size={10} />
            </button>
            {megaOpen && (panelMenu
              ? <div className="mega-menu panel-mega-menu" id="shop-mega-menu"><MenuTree items={menu} close={() => setMegaOpen(false)} /></div>
              : <div className="mega-menu" id="shop-mega-menu"><div className="mega-menu-inner"><div><h2>کشف محصولات</h2><button onClick={() => { onShop?.(); setMegaOpen(false); }}>همه محصولات</button><button onClick={() => { onShop?.(); setMegaOpen(false); }}>تازه رسیده‌ها</button><Link href="/offers" onClick={() => setMegaOpen(false)}>پیشنهادهای ویژه</Link></div><div><h2>برای تو</h2><a href="#campaigns" onClick={() => setMegaOpen(false)}>کشف کالکشن‌ها</a><Link href="/favorites" onClick={() => setMegaOpen(false)}>علاقه‌مندی‌های من</Link><a href="#about" onClick={() => setMegaOpen(false)}>راهنمای انتخاب</a></div><div><h2>قبل از خرید</h2><Link href={toolHref("size")} onClick={() => setMegaOpen(false)}>سایزیاب</Link><a href="#footer-help" onClick={() => setMegaOpen(false)}>ارسال و پرداخت</a><a href="#footer-help" onClick={() => setMegaOpen(false)}>سوالات متداول</a></div><a className="mega-feature" href="#campaigns" onClick={() => setMegaOpen(false)}><Image src="/images/training-campaign.webp" alt="" fill unoptimized sizes="300px" /><span>کالکشن جدید<Icon name="arrow" size={17} /></span></a></div></div>)}
          </div> : onShop ? <button onClick={onShop}>همه محصولات</button> : <Link href="/#collection">همه محصولات</Link>}
          {!panelMenu && (homepage && onShop ? <button onClick={onShop}>جدیدترین‌ها</button> : <Link href="/#collection">جدیدترین‌ها</Link>)}
          {!panelMenu && <Link href="/#campaigns">کالکشن‌ها</Link>}
          <Link className="nav-sale" href="/offers" aria-current={offersActive ? "page" : undefined}>پیشنهادهای ویژه</Link>
          <Link href="/blog">وبلاگ</Link>
        </nav>
        <Link className="brand" href="/" aria-label={`${storeName}، صفحه اصلی`}><BrandMark /><bdi>{storeName}</bdi></Link>
        <div className="header-actions">
          <StoreSearch showLabel={homepage} />
          <ThemeToggle />
          <Button variant="ghost" size="icon" className={`icon-button ${favoritesActive ? "chosen" : ""}`} asChild>
            <Link href="/favorites" aria-current={favoritesActive ? "page" : undefined} aria-label={`علاقه‌مندی‌ها، ${number.format(favoriteCount)} محصول`}>
              <Icon name="heart" />{favoriteCount > 0 && <span className="counter" aria-hidden="true">{number.format(favoriteCount)}</span>}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="icon-button" asChild>
            <Link href="/checkout" aria-label={cartCount ? `سبد خرید، ${number.format(cartCount)} محصول` : "سبد خرید"}>
              <Icon name="bag" />{cartCount > 0 && <span className="counter" aria-hidden="true">{number.format(cartCount)}</span>}
            </Link>
          </Button>
        </div>
      </div>
      {menuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="منوی موبایل">
        {panelMenu ? <MenuTree items={menu} close={() => setMenuOpen(false)} /> : <>
          <Link onClick={() => setMenuOpen(false)} href="/#collection">همه محصولات<Icon name="arrow" size={18} /></Link>
          <Link onClick={() => setMenuOpen(false)} href="/#collection">جدیدترین‌ها</Link>
          <Link onClick={() => setMenuOpen(false)} href="/#campaigns">کالکشن‌ها</Link>
          <a onClick={() => setMenuOpen(false)} href="#footer-help">راهنمای خرید</a>
        </>}
        <Link className="nav-sale" onClick={() => setMenuOpen(false)} href="/offers" aria-current={offersActive ? "page" : undefined}>پیشنهادهای ویژه</Link>
        <Link onClick={() => setMenuOpen(false)} href="/#shopping-tools">ابزارهای خرید</Link>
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

export function StoreFooter({ storeUrl, newsletterUrl, retail = false }: { storeUrl?: string; newsletterUrl?: string; retail?: boolean }) {
  return <footer className={`site-footer ${retail ? "retail-footer" : ""}`} id="footer-help">
    <div className="footer-content shell">
      <div className="footer-brand-block"><Link className="brand" href="/"><BrandMark /><bdi>{storeName}</bdi></Link><h2>هر روز،<br />یک قدم جلوتر.</h2><p>برای آن‌هایی که ادامه می‌دهند.</p></div>
      <div className="footer-links"><h3>کشف کن</h3><Link href="/#collection">همه محصولات</Link><Link href="/#collection">جدیدترین‌ها</Link><Link href="/#campaigns">کالکشن‌ها</Link><Link href="/#shopping-tools">ابزارهای خرید</Link>{newsletterUrl && <a href={newsletterUrl}>عضویت در خبرنامه ↗</a>}{storeUrl && <a href={storeUrl}>فروشگاه اصلی ↗</a>}</div>
      <div className="footer-help"><h3>کنارت هستیم</h3><details><summary>چطور سفارش بدهم؟</summary><p>مدل و تعداد را انتخاب کن. دکمهٔ خرید در صفحهٔ محصول تو را به سبد یا فروشگاه عرضه‌کننده هدایت می‌کند.</p></details><details><summary>ارسال و پرداخت</summary><p>هزینه و روش ارسال و گزینه‌های پرداخت پیش از ثبت نهایی سفارش نمایش داده می‌شود.</p></details><details><summary>شرایط بازگشت محصول</summary><p>قبل از ثبت سفارش، شرایط بازگشت و تعویض را در فروشگاه عرضه‌کننده بررسی کن.</p></details></div>
    </div>
    <div className="footer-statement" aria-hidden="true" dir="ltr">KEEP SHOWING UP.</div>
    <div className="footer-bottom shell"><span>تمام حقوق برای <bdi>{storeName}</bdi> محفوظ است.</span><span>فارسی / ایران</span><a href="https://sazito.com" target="_blank" rel="noreferrer">ساخته‌شده با سازیتو ↗</a></div>
  </footer>;
}
