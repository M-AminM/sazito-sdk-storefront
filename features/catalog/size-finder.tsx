"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const fits = ["چسبان", "معمولی", "آزاد"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
function measurement(value: FormDataEntryValue | null) {
  return Number(String(value ?? "").trim()
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
    .replace("٫", "."));
}

export function SizeFinder({ onBrowse }: { onBrowse?: () => void }) {
  const [fit, setFit] = useState(1);
  const [size, setSize] = useState("");
  const [invalid, setInvalid] = useState(false);
  return <form className="shop-stack" onChange={() => { setSize(""); setInvalid(false); }} onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const height = measurement(form.get("height"));
    const weight = measurement(form.get("weight"));
    if (!(height >= 140 && height <= 215 && weight >= 35 && weight <= 180)) {
      setInvalid(true);
      return;
    }
    const index = [55, 65, 75, 87, 100].filter(limit => weight > limit).length + Number(height >= 185) + fit - 1;
    setSize(sizes[Math.max(0, Math.min(5, index))]);
    setInvalid(false);
  }}>
    <label className="shop-stack">قد (سانتی‌متر)<Input name="height" inputMode="decimal" required maxLength={6} /></label>
    <label className="shop-stack">وزن (کیلوگرم)<Input name="weight" inputMode="decimal" required maxLength={6} /></label>
    <fieldset className="shop-stack">
      <legend>دوست دارید لباس چطور بنشیند؟</legend>
      <div className="shop-row">{fits.map((label, i) => <Button key={label} type="button" className="shop-pill"
        variant={fit === i ? "default" : "outline"} aria-pressed={fit === i} onClick={() => { setFit(i); setSize(""); }}>{label}</Button>)}</div>
    </fieldset>
    <Button type="submit" className="shop-pill">محاسبه سایز</Button>
    {invalid && <p className="shop-error" role="alert">قد را بین ۱۴۰ تا ۲۱۵ و وزن را بین ۳۵ تا ۱۸۰ وارد کنید.</p>}
    {size && <div className="shop-size-result"><span role="status">سایز پیشنهادی <bdi>{size}</bdi></span>
      {onBrowse && <Button type="button" variant="outline" className="shop-pill" onClick={onBrowse}>مشاهده محصولات</Button>}
    </div>}
    <p className="shop-note">سایز تقریبی است. اندازه‌های محصول را پیش از خرید بررسی کنید.</p>
  </form>;
}
