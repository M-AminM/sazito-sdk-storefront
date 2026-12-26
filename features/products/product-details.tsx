"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Heart, RotateCcw, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toggleFavorite, useFavorites } from "@/features/catalog/favorites";
import { SizeFinder } from "@/features/catalog/size-finder";
import { useCart } from "@/features/checkout/checkout-provider";
import { Icon, ProductPhoto } from "@/components/storefront/product-media";
import { StoreFooter } from "@/components/storefront/store-chrome";
import { ProductBreadcrumbs } from "./product-breadcrumbs";
import { VariantOptions } from "./variant-options";

export type DetailVariant = {
  id: number;
  label: string;
  price?: number;
  originalPrice?: number;
  available: boolean;
  sku?: string;
  imageIndex?: number;
  options?: { color?: string; size?: string; swatch?: string };
  checkout?: { minimum: number; maximum?: number };
};
export type DetailProduct = {
  id?: number;
  name: string;
  category?: string;
  images: { src: string; alt?: string }[];
  variants: DetailVariant[];
  description?: string;
  features: { name: string; value: string }[];
  href?: string;
};
const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });

export function ProductDetails({ product, storeUrl, reviewSummary, reviews }: {
  product: DetailProduct; storeUrl?: string; reviewSummary?: ReactNode; reviews?: ReactNode;
}) {
  const favorites = useFavorites();
  const saved = product.id !== undefined && favorites.includes(product.id);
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
    <main className="shop-product-page shell detail-main">
      <ProductBreadcrumbs><span aria-current="page"><bdi>{product.name}</bdi></span></ProductBreadcrumbs>
      <section className="detail-grid" aria-labelledby="product-name">
        <div className="detail-gallery">
          <div className="detail-main-photo"><ProductPhoto key={product.images[imageIndex]?.src || "placeholder"} image={product.images[imageIndex]} name={product.name} eager />{discount > 0 && <Badge className="detail-discount product-status" data-tone="sale" variant="outline">{number.format(discount)}٪ تخفیف</Badge>}</div>
          {product.images.length > 1 && <div className="detail-thumbnails" role="group" aria-label="تصاویر محصول">{product.images.map((image, index) => <button key={`${image.src}-${index}`} className={index === imageIndex ? "current" : ""} onClick={() => setImageIndex(index)} aria-label={`نمایش تصویر ${number.format(index + 1)} از ${product.name}`} aria-pressed={index === imageIndex}><ProductPhoto image={image} name={`${product.name}، تصویر ${number.format(index + 1)}`} /></button>)}</div>}
          <div className="gallery-bottom"><bdi dir="ltr">{number.format(product.images.length ? imageIndex + 1 : 0)} / {number.format(product.images.length)}</bdi></div>
        </div>
        <div className="detail-summary">
          <span className="eyebrow"><span />{product.category || "کالکشن جدید"}</span>
          <h1 id="product-name"><bdi>{product.name}</bdi></h1>
          {reviewSummary}
          <div className="detail-stock">
            <Badge className="product-status" data-tone={variant?.available ? "available" : "unavailable"} variant="outline">
              {variant?.available ? "موجود در فروشگاه" : "در حال حاضر ناموجود"}
            </Badge>
          </div>
          <div className="detail-price-block">{variant?.price !== undefined ? <><div className="detail-price"><strong><bdi dir="ltr">{number.format(variant.price)}</bdi></strong><span>تومان</span>{discount > 0 && <del>{number.format(variant.originalPrice!)} تومان</del>}</div>{discount > 0 && <p className="detail-savings">با این انتخاب، {number.format(variant.originalPrice! - variant.price)} تومان کمتر پرداخت کنید.</p>}</> : <p className="detail-unpriced">برای اطلاع از قیمت به فروشگاه مراجعه کنید.</p>}</div>
          <p className="detail-intro">{product.description ? product.description.slice(0, 230) + (product.description.length > 230 ? "…" : "") : "جزئیات این انتخاب را بررسی کنید و مدل دلخواهتان را پیدا کنید."}</p>
          <Dialog>
            <DialogTrigger asChild><Button variant="outline" className="shop-pill">سایزیاب</Button></DialogTrigger>
            <DialogContent dir="rtl" className="shop-dialog">
              <DialogHeader><DialogTitle>سایزیاب</DialogTitle><DialogDescription>با قد، وزن و فیت دلخواه</DialogDescription></DialogHeader>
              <SizeFinder />
            </DialogContent>
          </Dialog>
          <VariantOptions variants={product.variants} selectedIndex={variantIndex} disabled={addingToCart} select={selectVariant} />
          <div className="detail-purchase">
            {variant?.available && variant.checkout
              ? <AddToCart key={variant.id} variant={variant} {...variant.checkout} pending={addingToCart} setPending={setAddingToCart} />
              : product.href && variant?.available
                ? <>
                  <Button asChild className="shop-pill purchase-button"><a href={product.href} target="_blank" rel="noreferrer"><Icon name="bag" size={19} />خرید این محصول<Icon name="arrow" size={20} /></a></Button>
                  <p>ادامهٔ خرید در فروشگاه عرضه‌کننده انجام می‌شود.</p>
                  <MobilePurchaseBar variant={variant}>
                    <Button asChild><a href={product.href} target="_blank" rel="noreferrer">خرید این محصول</a></Button>
                  </MobilePurchaseBar>
                </>
                : <><Button className="shop-pill purchase-button" disabled>این محصول فعلاً موجود نیست</Button><Link className="text-button" href="/#collection">انتخاب‌های دیگر را ببینید<Icon name="arrow" size={17} /></Link></>}
          </div>
          <div className="detail-policies">
            <div><Truck aria-hidden="true" /><div>
              <Link href="/shopping-help#shipping">ارسال و تحویل</Link>
              <p>{variant?.checkout ? "روش و هزینهٔ ارسال در تسویه‌حساب مشخص می‌شود." : "روش و هزینهٔ ارسال را در فروشگاه عرضه‌کننده بررسی کنید."}</p>
            </div></div>
            <div><RotateCcw aria-hidden="true" /><div>
              <Link href="/shopping-help#returns">بازگشت و تعویض</Link>
              <p>شرایط بازگشت یا تعویض را پیش از خرید بررسی کنید.</p>
            </div></div>
          </div>
          {product.id !== undefined && <Button variant="outline" className="shop-pill mt-3 w-full" aria-pressed={saved} onClick={() => { if (product.id !== undefined) toggleFavorite(product.id); }}>
            <Heart fill={saved ? "currentColor" : "none"} />{saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          </Button>}
          <details className="purchase-guide"><summary>چطور این محصول را سفارش بدهم؟<span aria-hidden="true">+</span></summary><p>{variant?.checkout ? "مدل و تعداد را انتخاب کنید و به سبد خرید بروید. روش ارسال و پرداخت را در مرحلهٔ تسویه‌حساب انتخاب کنید." : "برای انتخاب مدل و تعداد و مشاهدهٔ شرایط ارسال و پرداخت، به فروشگاه عرضه‌کننده بروید."}</p></details>
        </div>
      </section>
      <section className="detail-information" aria-label="اطلاعات بیشتر محصول">
        <div className="detail-tabs" role="group" aria-label="بخش اطلاعات محصول">
          <button className={activeTab === "description" ? "active" : ""} aria-pressed={activeTab === "description"} onClick={() => setActiveTab("description")}>درباره‌ی محصول</button>
          <button className={activeTab === "features" ? "active" : ""} aria-pressed={activeTab === "features"} onClick={() => setActiveTab("features")}>مشخصات محصول</button>
        </div>
        <div className="information-content" aria-live="polite">{activeTab === "description" ? <div className="description-content"><span className="eyebrow">نگاهی نزدیک‌تر</span><h2>با <bdi>{product.name}</bdi> بیشتر آشنا شوید.</h2><p>{product.description || "توضیح بیشتری برای این محصول ثبت نشده است. برای بررسی شرایط خرید، اطلاعات کامل محصول را در فروشگاه اصلی ببینید."}</p></div> : <div className="specification-content"><h2>جزئیات این انتخاب</h2><dl><div><dt>نام محصول</dt><dd><bdi>{product.name}</bdi></dd></div>{product.category && <div><dt>دسته‌بندی</dt><dd><bdi>{product.category}</bdi></dd></div>}{variant?.sku && <div><dt>شناسه‌ی مدل</dt><dd><bdi>{variant.sku}</bdi></dd></div>}{product.features.map((feature, index) => <div key={`${feature.name}-${index}`}><dt>{feature.name}</dt><dd><bdi>{feature.value}</bdi></dd></div>)}</dl></div>}</div>
      </section>
      {reviews}
      <section className="detail-discover"><Icon name="bolt" size={42} /><div><span className="eyebrow">کالکشن را کامل کن</span><h2>برای تکرار بعدی آماده‌ای؟</h2></div><Link className="primary-button" href="/#collection">گشت‌وگذار در فروشگاه<Icon name="arrow" size={18} /></Link></section>
    </main>
    <StoreFooter storeUrl={storeUrl} />
  </>;
}

function AddToCart({ variant, minimum, maximum, pending, setPending }: {
  variant: DetailVariant; minimum: number; maximum?: number; pending: boolean; setPending: (pending: boolean) => void;
}) {
  const { addItems, canAdd } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(String(minimum));
  const [error, setError] = useState("");
  const count = Number(quantity);
  const valid = Number.isSafeInteger(count) && count >= minimum && (maximum === undefined || count <= maximum);

  async function addItem() {
    if (!canAdd || !valid || pending) return;
    setPending(true);
    setError("");
    const result = await addItems([{ id: variant.id, quantity: count }]).catch(() => undefined);
    if (result?.added) router.push("/checkout");
    else {
      setPending(false);
      setError(result?.error ?? "افزودن به سبد خرید انجام نشد.");
    }
  }

  return <form className="detail-cart-form" onSubmit={event => { event.preventDefault(); void addItem(); }}>
    <label>تعداد<Input type="number" inputMode="numeric" min={minimum} max={maximum} step="1" required value={quantity} onChange={event => { setQuantity(event.target.value); setError(""); }} disabled={pending} /></label>
    <Button type="submit" className="shop-pill purchase-button" disabled={!canAdd || !valid || pending} aria-busy={pending}>
      <Icon name="bag" size={19} />{pending ? "در حال افزودن…" : "افزودن به سبد خرید"}<Icon name="arrow" size={20} />
    </Button>
    {error && <p className="detail-cart-error detail-cart-inline-error" role="alert">{error}</p>}
    <MobilePurchaseBar variant={variant} message={error || (!valid ? "تعداد معتبر را در بخش خرید وارد کنید." : undefined)} error={Boolean(error)}>
      <Button type="submit" disabled={!canAdd || !valid || pending} aria-busy={pending}>
        {pending ? "در حال افزودن…" : "افزودن به سبد خرید"}
      </Button>
    </MobilePurchaseBar>
  </form>;
}

function MobilePurchaseBar({ variant, children, message, error }: {
  variant: DetailVariant; children: ReactNode; message?: string; error?: boolean;
}) {
  return <div className="mobile-purchase-bar">
    {message && <p className={error ? "detail-cart-error" : ""} role={error ? "alert" : undefined}>{message}</p>}
    <div className="mobile-purchase-summary">
      <strong>{variant.price === undefined ? "قیمت در فروشگاه" : <><bdi>{number.format(variant.price)}</bdi> تومان</>}</strong>
      <span><bdi>{variant.label}</bdi></span>
    </div>
    {children}
  </div>;
}
