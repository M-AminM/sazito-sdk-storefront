"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/features/checkout/checkout-provider";
import { money, number } from "./filters";
import type { CatalogProduct } from "./product";

export function PurchaseSet({ products, onClose }: { products: CatalogProduct[]; onClose: () => void }) {
  const { addItems, canAdd } = useCart();
  const [variants, setVariants] = useState<Record<number, string>>(() => Object.fromEntries(
    products.filter(product => product.variants.length === 1).map(product => [product.id, String(product.variants[0].id)]),
  ));
  const [pending, setPending] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [error, setError] = useState("");
  const remaining = products.slice(completed);
  const selected = remaining.map(product => product.variants.find(variant => String(variant.id) === variants[product.id]));
  const ready = remaining.length > 0 && selected.every(variant => variant !== undefined);

  async function purchase() {
    if (!ready || pending) return;
    setPending(true);
    const result = await addItems(selected.flatMap(variant => variant ? [{ id: variant.id, quantity: variant.minimum }] : []));
    setCompleted(completed + result.added);
    setError(result.error ?? "");
    setPending(false);
  }

  return <Dialog open onOpenChange={open => { if (!open && !pending) onClose(); }}>
    <DialogContent className="shop-dialog" dir="rtl" showCloseButton={!pending}>
      <DialogHeader><DialogTitle>{products.length === 1 ? "افزودن سریع" : "افزودن ست به سبد"}</DialogTitle>
        <DialogDescription>مدل هر محصول را از گزینه‌های موجود انتخاب کنید.</DialogDescription></DialogHeader>
      {remaining.map(product => {
        const variant = product.variants.find(item => String(item.id) === variants[product.id]);
        return <div key={product.id} className="shop-stack">
          <strong>{product.name}</strong>
          {product.variants.length ? <Select dir="rtl" value={variants[product.id] ?? ""} disabled={pending}
            onValueChange={value => setVariants(current => ({ ...current, [product.id]: value }))}>
            <SelectTrigger className="w-full" aria-label={`مدل ${product.name}`}><SelectValue placeholder="انتخاب مدل" /></SelectTrigger>
            <SelectContent dir="rtl" className="z-[70]">{product.variants.map(item => <SelectItem key={item.id} value={String(item.id)}>
              {item.label} · {money(item.price)}
            </SelectItem>)}</SelectContent>
          </Select> : product.href ? <Link className="underline" href={product.href}>شرایط خرید در صفحهٔ محصول</Link> : <p>خرید این محصول در دسترس نیست.</p>}
          {variant && variant.minimum > 1 && <small>حداقل تعداد خرید: {number.format(variant.minimum)}</small>}
        </div>;
      })}
      {completed > 0 && <p role="status">{number.format(completed)} محصول به سبد اضافه شد.</p>}
      {error && <p role="alert" className="shop-error">{error}</p>}
      {remaining.length > 0 && <Button className="shop-pill" disabled={!ready || pending || !canAdd} onClick={purchase}>
        <ShoppingBag />{pending ? "در حال افزودن…" : completed > 0 ? "افزودن موارد باقی‌مانده" : "افزودن به سبد"}
      </Button>}
      {completed > 0 && <Button className="shop-pill" variant="outline" asChild><Link href="/checkout">مشاهده سبد خرید</Link></Button>}
    </DialogContent>
  </Dialog>;
}
