"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Shuffle, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { GarmentLayers, type GarmentKind } from "@/components/storefront/garment";
import { toolLabels, type ShopTool } from "./tool-links";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toggleFavorite } from "./favorites";
import { groups, matchesGroup, money, number } from "./filters";
import { CatalogPhoto } from "./product-card";
import { SizeFinder } from "./size-finder";
import type { CatalogProduct } from "./product";

type Purchase = (products: CatalogProduct[]) => void;
const titles = { quiz: "استایل تمرینت را پیدا کن", size: "سایزیاب", outfit: "ست خودت را بساز", doll: "ست روی مانکن", pack: "ساک باشگاهت را ببند", swipe: "بکش و پسند کن" };
const descriptions = {
  quiz: "سه سؤال کوتاه، یک ست پیشنهادی",
  size: "با قد، وزن و فیت دلخواه",
  outfit: "بالاتنه و پایین‌تنه را عوض کنید و ترکیب دلخواهتان را ببینید.",
  doll: "بالاتنه، پایین‌تنه و اکسسوری‌ها را ترکیب کنید.",
  pack: "برای افزودن یا بیرون آوردن هر وسیله روی آن بزنید.",
  swipe: "به راست بکشید تا ذخیره شود، به چپ بکشید تا رد شود.",
};
const tops = ["hoodie", "tee", "bra", "jacket"];
const bottoms = ["joggers", "leggings", "shorts"];

export function ShopTools({ tool, products, favorites, close, launch, onPurchase, onBrowse }: {
  tool: ShopTool; products: CatalogProduct[]; favorites: number[]; close: () => void;
  launch: (tool: ShopTool) => void; onPurchase: Purchase; onBrowse: () => void;
}) {
  return <Dialog open onOpenChange={open => { if (!open) close(); }}>
    <DialogContent dir="rtl" className={`shop-dialog ${tool === "pack" || tool === "doll" || tool === "outfit" ? "shop-wide-dialog" : ""}`}>
      <DialogHeader><DialogTitle>{titles[tool]}</DialogTitle><DialogDescription>{descriptions[tool]}</DialogDescription></DialogHeader>
      {tool === "size" ? <SizeFinder onBrowse={onBrowse} />
        : tool === "quiz" ? <Quiz products={products} onPurchase={onPurchase} onSize={() => launch("size")} />
        : tool === "outfit" ? <OutfitBuilder products={products} onPurchase={onPurchase} />
        : tool === "doll" ? <OutfitBuilder products={products} onPurchase={onPurchase} mannequin />
        : tool === "pack" ? <Pack products={products} onPurchase={onPurchase} />
        : <Swipe products={products} favorites={favorites} />}
    </DialogContent>
  </Dialog>;
}

const questions = [
  { title: "برای چه کسی خرید می‌کنید؟", options: [["خانم", "women"], ["آقا", "men"]] },
  { title: "بیشتر چه می‌کنید؟", options: [[groups.lift, "lift"], [groups.run, "run"], [groups.rest, "rest"]] },
  { title: "کدام رنگ؟", options: [["روشن", "light"], ["دودی", "#5d6773"], ["مشکی", "#1c1c1c"]] },
] as const;

function Quiz({ products, onPurchase, onSize }: { products: CatalogProduct[]; onPurchase: Purchase; onSize: () => void }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const step = questions[answers.length];
  const [audience, activity, color] = answers;
  const candidates = products.filter(product => !product.soldOut && (!product.audience || product.audience === audience));
  const score = (product: CatalogProduct) =>
    Number(product.audience === audience)
    + 2 * Number(matchesGroup(product, activity === "run" || activity === "rest" ? activity : "lift"))
    + Number(color === "light" ? /سفید|روشن|کرم|white|cream/i.test(product.searchText) : product.color === color);
  const ranked = [...candidates].sort((a, b) => score(b) - score(a));
  const picks = [ranked.find(product => tops.includes(product.kind ?? "")), ranked.find(product => bottoms.includes(product.kind ?? ""))]
    .filter((product): product is CatalogProduct => Boolean(product));

  return <div className="shop-stack">
    {step ? <>
      <p className="shop-note">سؤال {number.format(answers.length + 1)} از {number.format(questions.length)}</p>
      <progress value={answers.length} max={questions.length} aria-label="پیشرفت پرسش‌نامه" />
      <h3>{step.title}</h3>
      {step.options.map(([label, value]) => <Button variant="outline" key={value} className="shop-pill" onClick={() => setAnswers([...answers, value])}>{label}</Button>)}
      {answers.length > 0 && <Button variant="ghost" onClick={() => setAnswers(answers.slice(0, -1))}>سؤال قبلی</Button>}
    </> : <>
      <h3>ست پیشنهادی شما</h3>
      {picks.length ? <>
        {picks.map(product => <ProductRow key={product.id} product={product} />)}
        <Button className="shop-pill" onClick={() => onPurchase(picks)}>انتخاب مدل و افزودن به سبد</Button>
      </> : <p>محصولی برای این انتخاب پیدا نشد.</p>}
      <Button variant="outline" className="shop-pill" onClick={onSize}>سایزم را محاسبه کن</Button>
      <Button variant="ghost" onClick={() => setAnswers([])}>شروع دوباره</Button>
    </>}
  </div>;
}

function ProductRow({ product }: { product: CatalogProduct }) {
  const body = <><span className="shop-row-photo"><CatalogPhoto product={product} /></span>
    <span><strong>{product.name}</strong>{product.price !== undefined && <small>{money(product.price)}</small>}</span></>;
  return product.href ? <Link className="shop-product-row" href={product.href}>{body}</Link> : <div className="shop-product-row">{body}</div>;
}

const slots = [
  { key: "top", label: "بالاتنه", kinds: tops },
  { key: "bottom", label: "پایین‌تنه", kinds: bottoms },
  { key: "cap", label: "کلاه", kinds: ["cap"] },
  { key: "bag", label: "ساک", kinds: ["bag"] },
] as const;
const garmentPlacement: Record<GarmentKind, string> = {
  cap: "translate(97 -16) scale(.45)", bag: "translate(196 236) scale(.45)", shorts: "translate(50 198)",
  joggers: "translate(50 236)", leggings: "translate(50 236)", bra: "translate(50 60)",
  hoodie: "translate(50 68)", tee: "translate(50 68)", jacket: "translate(50 68)",
};

function OutfitBuilder({ products, onPurchase, mannequin = false }: { products: CatalogProduct[]; onPurchase: Purchase; mannequin?: boolean }) {
  const [selection, setSelection] = useState<Record<string, number>>({});
  const options = (mannequin ? slots : slots.slice(0, 2)).map(slot => {
    const items = products.filter(product => !product.soldOut && slot.kinds.some(kind => kind === product.kind));
    return { ...slot, items: mannequin ? [undefined, ...items] : items };
  });
  const chosen = options.map(slot => slot.items[(selection[slot.key] ?? 0) % slot.items.length]);
  const items = chosen.filter((product): product is CatalogProduct => Boolean(product));

  function change(key: string, delta: number, length: number) {
    setSelection(current => ({ ...current, [key]: ((current[key] ?? 0) + delta + length) % length }));
  }

  return <section className={mannequin ? "shop-builder shop-mannequin" : "shop-builder"}>
    <div className="shop-stack">
      
      {options.map((slot, index) => <div className="shop-builder-control" key={slot.key}>
        <Button type="button" variant="outline" size="icon" className="shop-icon" aria-label={`${slot.label} قبلی`} disabled={slot.items.length < 2}
          onClick={() => change(slot.key, -1, slot.items.length)}><ChevronRight /></Button>
        <div><small>{slot.label}</small><strong>{chosen[index]?.name ?? "—"}</strong></div>
        <Button type="button" variant="outline" size="icon" className="shop-icon" aria-label={`${slot.label} بعدی`} disabled={slot.items.length < 2}
          onClick={() => change(slot.key, 1, slot.items.length)}><ChevronLeft /></Button>
      </div>)}
      {mannequin && <Button className="shop-pill" variant="outline" disabled={options.every(slot => slot.items.length < 2)}
        onClick={() => setSelection(Object.fromEntries(options.map(slot => [slot.key, slot.items.length <= 1 ? 0 : 1 + Math.floor(Math.random() * (slot.items.length - 1))])))}>
        <Shuffle /> ست تصادفی
      </Button>}
      <SetSummary products={items} onPurchase={onPurchase} />
    </div>
    <div className="shop-outfit-preview">
      {mannequin ? <svg role="img" aria-label="مانکن با ست انتخابی" viewBox="0 0 300 500">
        <ellipse cx="150" cy="486" rx="90" ry="9" fill="rgb(0 0 0 / 18%)" />
        <g fill="#b7a99a"><circle cx="150" cy="62" r="30" /><path d="M140 88H160L162 112L204 126L232 262L218 268L188 160L184 262L190 270L170 468L186 482H156L150 300L144 482H114L130 468L110 270L116 262L112 160L82 268L68 262L96 126L138 112Z" /></g>
        {[chosen[1], chosen[0], chosen[2], chosen[3]].map(product => product?.kind && <g key={product.id} transform={garmentPlacement[product.kind]}>
          <GarmentLayers kind={product.kind} color={product.color ?? "#b9a98c"} />
        </g>)}
      </svg> : items.length ? items.map(product => <div className="shop-outfit-item" key={product.id}><CatalogPhoto product={product} /></div>)
        : <p>با انتشار پوشاک در فروشگاه، می‌توانید ست بسازید.</p>}
    </div>
  </section>;
}

function SetSummary({ products, onPurchase }: { products: CatalogProduct[]; onPurchase: Purchase }) {
  const priced = products.length > 0 && products.every(product => product.price !== undefined);
  return <>
    {priced && <strong>جمع از {money(products.reduce((total, product) => total + (product.price ?? 0), 0))}</strong>}
    <Button className="shop-pill" disabled={!products.length} onClick={() => onPurchase(products)}>انتخاب مدل و افزودن به سبد <ArrowLeft /></Button>
  </>;
}

function Pack({ products, onPurchase }: { products: CatalogProduct[]; onPurchase: Purchase }) {
  const [selected, setSelected] = useState<number[]>([]);
  const items = products.filter(product => !product.soldOut);
  const packed = items.filter(product => selected.includes(product.id));
  function toggle(id: number) {
    setSelected(current => current.includes(id) ? current.filter(item => item !== id) : current.length < 8 ? [...current, id] : current);
  }
  return <div className="shop-pack">
    <div className="shop-stack">
      <div className="shop-pack-bag">
        <p role="status">{number.format(packed.length)} از ۸ وسیله</p>
        <div className="shop-row">{packed.map(product => <Button key={product.id} variant="secondary" onClick={() => toggle(product.id)} aria-label={`بیرون آوردن ${product.name}`}>{product.name}<X /></Button>)}</div>
      </div>
      <SetSummary products={packed} onPurchase={onPurchase} />
    </div>
    <div className="shop-pack-grid">{items.map(product => <Button key={product.id} variant="outline"
      aria-pressed={selected.includes(product.id)} disabled={selected.length === 8 && !selected.includes(product.id)} onClick={() => toggle(product.id)}>
      <span><CatalogPhoto product={product} /></span>{product.name}
    </Button>)}</div>
    {!items.length && <p>محصول موجودی برای انتخاب پیدا نشد.</p>}
  </div>;
}

function Swipe({ products, favorites }: { products: CatalogProduct[]; favorites: number[] }) {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const product = products[index];
  function advance(like: boolean) {
    if (!product) return;
    if (like && !favorites.includes(product.id)) toggleFavorite(product.id);
    setIndex(index + 1);
  }
  return <div className="shop-stack">
    {product ? <>
      <p className="shop-note" role="status">{number.format(index + 1)} از {number.format(products.length)}</p>
      <div className="shop-swipe" onPointerDown={event => {
        if (event.button !== 0) return;
        start.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerCancel={() => { start.current = null; }} onPointerUp={event => {
        const delta = start.current === null ? 0 : event.clientX - start.current;
        start.current = null;
        if (Math.abs(delta) > 60) advance(delta > 0);
      }}>
        <div><CatalogPhoto product={product} /></div><strong>{product.name}</strong>
        {product.price !== undefined && <p>{money(product.price)}</p>}
      </div>
      <div className="shop-row"><Button className="shop-pill" onClick={() => advance(true)}><Heart /> پسندیدم</Button>
        <Button className="shop-pill" variant="outline" onClick={() => advance(false)}><X /> رد</Button></div>
    </> : <><p>{products.length ? "همه محصولات را دیدید." : "محصولی برای نمایش پیدا نشد."}</p>
      <Button className="shop-pill" asChild><Link href="/favorites">دیدن علاقه‌مندی‌ها</Link></Button>
      {products.length > 0 && <Button className="shop-pill" variant="outline" onClick={() => setIndex(0)}>دوباره</Button>}</>}
  </div>;
}

export function ToolTiles({ launch }: { launch: (tool: ShopTool) => void }) {
  const tools = Object.keys(toolLabels) as ShopTool[];

  return <section className="shell shopping-tools" id="shopping-tools" aria-labelledby="tools-title">
    <div className="section-heading"><h2 id="tools-title">ابزارهای خرید</h2></div>
    <div className="shopping-tool-grid">{tools.map(tool => <Button key={tool} className="shopping-tool-tile" variant="outline" aria-haspopup="dialog" onClick={() => launch(tool)}>
      <span><strong>{toolLabels[tool]}</strong><small>{descriptions[tool]}</small></span><ArrowLeft />
    </Button>)}</div>
  </section>;
}
