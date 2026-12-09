"use client";

import Link from "next/link";
import type { MenuItem } from "@sazito/client-sdk";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCheckoutClient } from "./checkout-provider";
import { Icon, ProductPhoto } from "./ui";
import { StoreHeader, StoreFooter } from "./store-chrome";

export type DetailVariant = {
  id: number;
  label: string;
  price?: number;
  originalPrice?: number;
  available: boolean;
  sku?: string;
  imageIndex?: number;
  checkout?: { minimum: number; maximum?: number };
};
export type DetailProduct = {
  name: string;
  category?: string;
  images: { src: string; alt?: string }[];
  variants: DetailVariant[];
  description?: string;
  features: { name: string; value: string }[];
  href?: string;
};
const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });

export function ProductDetails({ product, storeName = "پالس", menu }: { product: DetailProduct; storeName?: string; menu?: MenuItem[] }) {
  const initialVariant = Math.max(0, product.variants.findIndex(v => v.available));
  const [variantIndex, setVariantIndex] = useState(initialVariant);
  const [imageIndex, setImageIndex] = useState(() => {
    const index = product.variants[initialVariant]?.imageIndex;
    return index !== undefined && index >= 0 ? index : 0;
  });
  const [activeTab, setActiveTab] = useState("description");
  const [addingToCart, setAddingToCart] = useState(false);
  const variant = product.variants[variantIndex];
  const discount = variant?.price !== undefined && variant.originalPrice !== undefined && variant.originalPrice > variant.price
    ? Math.round((1 - variant.price / variant.originalPrice) * 100) : 0;

  function selectVariant(index: number) {
    setVariantIndex(index);
    const photoIndex = product.variants[index]?.imageIndex;
    if (photoIndex !== undefined && photoIndex >= 0 && photoIndex < product.images.length) setImageIndex(photoIndex);
  }

  return <>
    <a className="skip-link" href="#product-name">رفتن به جزئیات محصول</a>
    <StoreHeader menu={menu} name={storeName} storeUrl={product.href} />
    <main className="shell detail-main">
      <nav className="breadcrumbs" aria-label="مسیر صفحه"><Link href="/">خانه</Link><Icon name="chevron-next" size={11} /><Link href="/#collection">فروشگاه</Link><Icon name="chevron-next" size={11} /><span aria-current="page"><bdi>{product.name}</bdi></span></nav>
      <section className="detail-grid" aria-labelledby="product-name">
        <div className="detail-gallery">
          <div className="detail-main-photo"><ProductPhoto key={product.images[imageIndex]?.src || "placeholder"} image={product.images[imageIndex]} name={product.name} />{discount > 0 && <span className="detail-discount">{number.format(discount)}٪ تخفیف</span>}<span className="gallery-caption"><Icon name="bolt" size={15} />آماده برای حرکت</span></div>
          {product.images.length > 1 && <div className="detail-thumbnails" role="group" aria-label="تصاویر محصول">{product.images.map((image, index) => <button key={`${image.src}-${index}`} className={index === imageIndex ? "current" : ""} onClick={() => setImageIndex(index)} aria-label={`نمایش تصویر ${number.format(index + 1)} از ${product.name}`} aria-pressed={index === imageIndex}><ProductPhoto image={image} name={`${product.name}، تصویر ${number.format(index + 1)}`} /></button>)}</div>}
          <div className="gallery-bottom"><bdi dir="ltr">{number.format(product.images.length ? imageIndex + 1 : 0)} / {number.format(product.images.length)}</bdi><span>جزئیاتی که تفاوت را می‌سازند.</span></div>
        </div>
        <div className="detail-summary">
          <span className="eyebrow"><span />{product.category || "کالکشن جدید"}</span>
          <h1 id="product-name"><bdi>{product.name}</bdi></h1>
          <div className={`detail-stock ${variant?.available ? "in-stock" : ""}`}><span />{variant?.available ? "موجود در فروشگاه" : "در حال حاضر ناموجود"}{variant?.sku && <span className="detail-sku">شناسه: <bdi>{variant.sku}</bdi></span>}</div>
          <div className="detail-price-block">{variant?.price !== undefined ? <><div className="detail-price"><strong><bdi dir="ltr">{number.format(variant.price)}</bdi></strong><span>تومان</span>{discount > 0 && <del>{number.format(variant.originalPrice!)} تومان</del>}</div>{discount > 0 && <p className="detail-savings">با این انتخاب، {number.format(variant.originalPrice! - variant.price)} تومان کمتر پرداخت کنید.</p>}</> : <p className="detail-unpriced">برای اطلاع از قیمت به فروشگاه مراجعه کنید.</p>}</div>
          <p className="detail-intro">{product.description ? product.description.slice(0, 230) + (product.description.length > 230 ? "…" : "") : "جزئیات این انتخاب را بررسی کنید و مدل دلخواهتان را پیدا کنید."}</p>
          {product.variants.length > 1 && <fieldset className="variant-options" disabled={addingToCart}><legend>انتخاب مدل <span>{number.format(product.variants.length)} گزینه</span></legend><div>{product.variants.map((item, index) => <button key={item.id} className={index === variantIndex ? "selected" : ""} aria-pressed={index === variantIndex} onClick={() => selectVariant(index)}><bdi>{item.label}</bdi>{!item.available && <small>ناموجود</small>}{index === variantIndex && <Icon name="check" size={15} />}</button>)}</div></fieldset>}
          <div className="detail-purchase">
            {variant?.available && variant.checkout ? <AddToCart key={variant.id} variantId={variant.id} {...variant.checkout} pending={addingToCart} setPending={setAddingToCart} />
              : product.href && variant?.available ? <><a className="primary-button purchase-button" href={product.href} target="_blank" rel="noreferrer"><Icon name="bag" size={19} />خرید این محصول<Icon name="arrow" size={20} /></a><p>ادامهٔ خرید در فروشگاه عرضه‌کننده انجام می‌شود.</p></>
              : <><button className="primary-button purchase-button" disabled>این محصول فعلاً موجود نیست</button><Link className="text-button" href="/#collection">انتخاب‌های دیگر را ببینید<Icon name="arrow" size={17} /></Link></>}
          </div>
          <div className="detail-promises"><div><Icon name="bolt" /><span>برای حرکت، هر روز</span></div><div><Icon name="box" /><span>جزئیات ارسال در مرحله‌ی خرید</span></div></div>
          <details className="purchase-guide"><summary>چطور این محصول را سفارش بدهم؟<span aria-hidden="true">+</span></summary><p>{variant?.checkout ? "مدل و تعداد را انتخاب کنید و به سبد خرید بروید. روش ارسال و پرداخت را در مرحلهٔ تسویه‌حساب انتخاب کنید." : "برای انتخاب مدل و تعداد و مشاهدهٔ شرایط ارسال و پرداخت، به فروشگاه عرضه‌کننده بروید."}</p></details>
        </div>
      </section>
      <section className="detail-information" aria-label="اطلاعات بیشتر محصول">
        <div className="detail-tabs" role="group" aria-label="بخش اطلاعات محصول"><button className={activeTab === "description" ? "active" : ""} aria-pressed={activeTab === "description"} onClick={() => setActiveTab("description")}>درباره‌ی محصول</button><button className={activeTab === "features" ? "active" : ""} aria-pressed={activeTab === "features"} onClick={() => setActiveTab("features")}>مشخصات محصول</button><span className="information-star" aria-hidden="true" dir="ltr">THE DETAILS.</span></div>
        <div className="information-content" aria-live="polite">{activeTab === "description" ? <div className="description-content"><span className="eyebrow">نگاهی نزدیک‌تر</span><h2>با <bdi>{product.name}</bdi> بیشتر آشنا شوید.</h2><p>{product.description || "توضیح بیشتری برای این محصول ثبت نشده است. برای بررسی شرایط خرید، اطلاعات کامل محصول را در فروشگاه اصلی ببینید."}</p></div> : <div className="specification-content"><h2>جزئیات این انتخاب</h2><dl><div><dt>نام محصول</dt><dd><bdi>{product.name}</bdi></dd></div>{product.category && <div><dt>دسته‌بندی</dt><dd><bdi>{product.category}</bdi></dd></div>}{variant?.sku && <div><dt>شناسه‌ی مدل</dt><dd><bdi>{variant.sku}</bdi></dd></div>}{product.features.map((feature, index) => <div key={`${feature.name}-${index}`}><dt>{feature.name}</dt><dd><bdi>{feature.value}</bdi></dd></div>)}</dl></div>}</div>
      </section>
      <section className="detail-discover"><Icon name="bolt" size={42} /><div><span className="eyebrow">کالکشن را کامل کن</span><h2>برای تکرار بعدی آماده‌ای؟</h2></div><Link className="primary-button" href="/#collection">گشت‌وگذار در فروشگاه<Icon name="arrow" size={18} /></Link></section>
    </main>
    <StoreFooter name={storeName} storeUrl={product.href} />
  </>;
}

function AddToCart({ variantId, minimum, maximum, pending, setPending }: {
  variantId: number; minimum: number; maximum?: number; pending: boolean; setPending: (pending: boolean) => void;
}) {
  const client = useCheckoutClient();
  const router = useRouter();
  const [quantity, setQuantity] = useState(String(minimum));
  const [error, setError] = useState("");
  const count = Number(quantity);
  const valid = Number.isSafeInteger(count) && count >= minimum && (maximum === undefined || count <= maximum);

  async function addItem() {
    if (!client || !valid || pending) return;
    setPending(true);
    setError("");
    const result = await client.cart.addItemWithAttributes(variantId, count).catch(() => null);
    setPending(false);
    if (result?.data && client.getCredentialsManager().getCartCredentials()) {
      router.push("/checkout");
      return;
    }
    setError(result?.error?.status === 422
      ? "این تعداد برای مدل انتخاب‌شده قابل خرید نیست. موجودی یا تعداد را بررسی کنید."
      : "افزودن به سبد خرید انجام نشد. دوباره تلاش کنید.");
  }

  return <form className="detail-cart-form" onSubmit={event => { event.preventDefault(); void addItem(); }}>
    <label>تعداد<input type="number" min={minimum} max={maximum} step="1" required value={quantity} onChange={event => setQuantity(event.target.value)} disabled={pending} /></label>
    <button className="primary-button purchase-button" disabled={!client || !valid || pending} aria-busy={pending}>
      <Icon name="bag" size={19} />{pending ? "در حال افزودن…" : "افزودن به سبد خرید"}<Icon name="arrow" size={20} />
    </button>
    {error && <p className="detail-cart-error" role="alert">{error}</p>}
  </form>;
}
