"use client";

import { useId, type CSSProperties } from "react";
import { Icon } from "@/components/storefront/product-media";
import { Badge } from "@/components/ui/badge";
import { number } from "@/features/catalog/filters";
import type { DetailVariant } from "./product-details";

type Props = {
  variants: DetailVariant[];
  selectedIndex: number;
  disabled: boolean;
  select: (index: number) => void;
};

const namedColors: Record<string, string> = {
  مشکی: "#202020", سفید: "#fff", خاکستری: "#8a8a8a", ذغالی: "#48484a",
  "سرمه‌ای": "#263454", سبزآبی: "#397d79", زرشکی: "#752d43", صورتی: "#c1758d",
  آبی: "#4776a0", سبز: "#5b7554", قرمز: "#ad3242", "قهوه‌ای": "#705040",
  کرم: "#e5d7c3", بنفش: "#806593", زرد: "#d9b84d", نارنجی: "#c86b35",
};

export function VariantOptions({ variants, selectedIndex, disabled, select }: Props) {
  const id = useId();
  const selected = variants[selectedIndex];
  if (!selected) return null;

  const colors = [...new Set(variants.flatMap(item => item.options?.color ? [item.options.color] : []))];
  const sizes = [...new Set(variants.flatMap(item => item.options?.size ? [item.options.size] : []))];
  const signatures = new Set(variants.map(item => JSON.stringify([item.options?.color, item.options?.size])));
  const canGroup = variants.every(item => item.options && Boolean(item.options.color) === Boolean(colors.length)
    && Boolean(item.options.size) === Boolean(sizes.length)) && signatures.size === variants.length;

  if (!canGroup) {
    if (variants.length < 2) return null;
    return <fieldset className="variant-options" disabled={disabled}>
      <legend>انتخاب مدل <span>{number.format(variants.length)} گزینه</span></legend>
      <div className="variant-grid">
        {variants.map((item, index) => <label className="variant-option" data-unavailable={!item.available} key={item.id}>
          <input className="sr-only" type="radio" name={id} checked={index === selectedIndex} disabled={!item.available} onChange={() => select(index)} />
          <span className="variant-option-marker" aria-hidden="true">{index === selectedIndex && <Icon name="check" size={14} />}</span>
          <span className="variant-option-text"><bdi>{item.label}</bdi>{!item.available && <Unavailable />}</span>
        </label>)}
      </div>
    </fieldset>;
  }

  return <>
    {colors.length > 0 && <fieldset className="variant-options" disabled={disabled}>
      <legend>رنگ <span><bdi>{selected.options?.color}</bdi></span></legend>
      <div className="variant-chips">
        {colors.map(color => {
          const swatch = variants.find(item => item.options?.color === color && item.options?.swatch)?.options?.swatch ?? namedColors[color];
          const next = variants.findIndex(item => item.options?.color === color && item.options.size === selected.options?.size && item.available);
          const availableIndex = next !== -1 ? next : variants.findIndex(item => item.options?.color === color && item.available);
          return <OptionChip key={color} name={`${id}-color`} label={color} swatch={swatch}
            checked={color === selected.options?.color} disabled={availableIndex === -1} select={() => select(availableIndex)} />;
        })}
      </div>
    </fieldset>}
    {sizes.length > 0 && <fieldset className="variant-options" disabled={disabled}>
      <legend>سایز <span><bdi>{selected.options?.size}</bdi></span></legend>
      <div className="variant-chips">
        {sizes.map(size => {
          const index = variants.findIndex(item => item.options?.color === selected.options?.color && item.options?.size === size);
          return <OptionChip key={size} name={`${id}-size`} label={size} checked={index === selectedIndex}
            disabled={!variants[index]?.available} select={() => select(index)} />;
        })}
      </div>
    </fieldset>}
  </>;
}

function OptionChip({ name, label, swatch, checked, disabled, select }: {
  name: string; label: string; swatch?: string; checked: boolean; disabled: boolean; select: () => void;
}) {
  return <label className="variant-chip" data-unavailable={disabled}>
    <input className="sr-only" type="radio" name={name} checked={checked} disabled={disabled} onChange={select} />
    {swatch && <span className="variant-swatch" style={{ "--swatch": swatch } as CSSProperties} aria-hidden="true" />}
    <bdi>{label}</bdi>{disabled && <Unavailable />}
  </label>;
}

function Unavailable() {
  return <Badge className="product-status" data-tone="unavailable" variant="outline">ناموجود</Badge>;
}
