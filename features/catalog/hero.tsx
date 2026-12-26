"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CatalogGroup } from "./filters";

const slides = [
  {
    title: "با ریتم خودت.",
    description: "چیزهایی که برای حرکت بعدی لازم داری.",
    image: "/images/slider-strength.webp",
    alt: "ورزشکاری با تی‌شرت سبز در حال آماده‌شدن برای تمرین قدرتی",
    group: "lift",
  },
  {
    title: "برای تکرار بعدی.",
    description: "کالکشن جدید. همراهِ هر قدمی که جلوتر می‌روی.",
    image: "/images/slider-running.webp",
    alt: "دونده‌ای با ژاکت مرجانی روی پیست در سپیده‌دم",
    group: "all",
  },
  {
    title: "برای هر روزی.",
    description: "از تمرین‌های سخت تا روزهای استراحت.",
    image: "/images/slider-everyday-men.webp",
    alt: "مردی با هودی طوسی و ساک ورزشی مشکی در حال قدم‌زدن",
    group: "rest",
  },
] as const;

const slideInterval = 6000;

export function Hero({ onBrowse }: { onBrowse: (group: CatalogGroup) => void }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  useEffect(() => {
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => setIndex(current => (current + 1) % slides.length), slideInterval);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [index]);

  return <section className="campaign-hero" aria-labelledby="hero-title">
    {slides.map((item, i) => <Image key={item.image} className="hero-image" data-active={i === index}
      src={item.image} alt={i === index ? item.alt : ""} aria-hidden={i !== index}
      fill unoptimized loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"} sizes="100vw" />)}
    <div className="hero-shade" />
    <div className="hero-content">
      <h1 id="hero-title">{slide.title}</h1>
      <p>{slide.description}</p>
      <div className="hero-buttons">
        <Button className="primary-button button-white" onClick={() => onBrowse(slide.group)}>همین حالا خرید کن</Button>
        <Button className="primary-button button-white" asChild><a href="#campaigns">کالکشن را کشف کن</a></Button>
      </div>
    </div>
    <div className="campaign-slides" role="group" aria-label="بنرهای فروشگاه">
      {slides.map((item, i) => <Button key={item.title} type="button" size="icon" variant="ghost"
        aria-label={item.title} aria-pressed={i === index} onClick={() => setIndex(i)}><span /></Button>)}
    </div>
  </section>;
}
