"use client";

import Link from "next/link";
import { Garment } from "@/components/storefront/garment";
import { Icon, ProductPhoto } from "@/components/storefront/product-media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isDiscounted, number } from "./filters";
import { toggleFavorite } from "./favorites";
import type { CatalogProduct } from "./product";

export function CatalogPhoto({ product }: { product: CatalogProduct }) {
  return product.image || !product.kind
    ? <ProductPhoto image={product.image} name={product.name} />
    : <div className="product-photo illustrated-product"><Garment kind={product.kind} color={product.color ?? "#b9a98c"} /></div>;
}

export function ProductCard({ product, saved, onQuickAdd, onProductNavigate }: {
  product: CatalogProduct; saved: boolean; onQuickAdd?: (product: CatalogProduct) => void; onProductNavigate?: () => void;
}) {
  const discount = isDiscounted(product);
  const badgeTone = product.soldOut ? "unavailable" : discount ? "sale" : "neutral";
  return <article className="product-card">
    <div className="card-media">
      {product.href ? <Link className="photo-link" href={product.href} onNavigate={onProductNavigate} aria-label={`جزئیات ${product.name}`}><CatalogPhoto product={product} /></Link>
        : <CatalogPhoto product={product} />}
      <Button type="button" size="icon" variant="ghost" className={`favorite-button ${saved ? "saved" : ""}`}
        aria-label={`${saved ? "حذف از" : "افزودن به"} علاقه‌مندی‌ها: ${product.name}`} aria-pressed={saved}
        onClick={() => toggleFavorite(product.id)}><Icon name="heart" size={20} /></Button>
      <Badge className="product-badge product-status" data-tone={badgeTone} variant="outline">
        {product.soldOut ? "ناموجود" : discount ? `${number.format(Math.round((1 - product.price! / product.originalPrice!) * 100))}٪ تخفیف` : "جدید"}
      </Badge>
      {onQuickAdd && product.variants.length > 0
        ? <Button className="quick-shop" variant="secondary" aria-haspopup="dialog" onClick={() => onQuickAdd(product)}>افزودن سریع<Icon name="bag" size={17} /></Button>
        : product.href && <Button className="quick-shop" variant="secondary" asChild><Link href={product.href} onNavigate={onProductNavigate}>مشاهده محصول<Icon name="arrow" size={17} /></Link></Button>}
    </div>
    <div className="card-details">
      <span className="product-category">{product.audience === "women" ? "زنانه" : product.audience === "men" ? "مردانه" : "کالکشن جدید"}</span>
      <h3>{product.href ? <Link href={product.href} onNavigate={onProductNavigate}><bdi>{product.name}</bdi></Link> : <bdi>{product.name}</bdi>}</h3>
      <div className="price-row">
        {product.price !== undefined ? <>
          <span className="product-price">{product.varies && <small>از </small>}<strong><bdi>{number.format(product.price)}</bdi></strong><small>تومان</small></span>
          {discount && <del><bdi>{number.format(product.originalPrice!)}</bdi></del>}
        </> : <span className="product-category">قیمت در فروشگاه</span>}
      </div>
    </div>
  </article>;
}
