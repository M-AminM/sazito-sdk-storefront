import type { CatalogProduct } from "./product";

export const groups = {
  all: "همه محصولات",
  women: "زنانه",
  men: "مردانه",
  accessories: "اکسسوری",
  lift: "بدنسازی",
  run: "دویدن",
  rest: "روز استراحت",
  sale: "تخفیف‌دارها",
} as const;
export type CatalogGroup = keyof typeof groups;
export type SortOrder = "newest" | "price-asc" | "price-desc" | "name";

export const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });
export const money = (price: number) => `${number.format(price)} تومان`;

export function normalizeSearch(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u064b-\u065f]/g, "").trim();
}

export function isDiscounted(product: CatalogProduct) {
  return !product.varies && product.price !== undefined && product.originalPrice !== undefined && product.originalPrice > product.price;
}

export function matchesGroup(product: CatalogProduct, group: CatalogGroup) {
  switch (group) {
    case "all": return true;
    case "women": return product.audience === "women" || (!product.audience && product.kind !== undefined && !["cap", "bag"].includes(product.kind));
    case "men": return product.audience === "men" || (!product.audience && ["tee", "joggers", "hoodie", "jacket", "shorts"].includes(product.kind ?? ""));
    case "accessories": return /^cap$|^bag$/.test(product.kind ?? "") || /بند لیفت|قمقمه|اکسسوری|accessor/i.test(product.searchText);
    case "lift": return ["tee", "bra", "leggings"].includes(product.kind ?? "");
    case "run": return ["jacket", "shorts", "leggings", "bra"].includes(product.kind ?? "");
    case "rest": return ["hoodie", "joggers", "tee"].includes(product.kind ?? "");
    case "sale": return isDiscounted(product);
  }
}

export function sortProducts(products: CatalogProduct[], order: SortOrder) {
  if (order === "newest") return products;
  return [...products].sort((a, b) => {
    if (order === "name") return a.name.localeCompare(b.name, "fa");
    if (a.price === undefined) return b.price === undefined ? 0 : 1;
    if (b.price === undefined) return -1;
    return order === "price-asc" ? a.price - b.price : b.price - a.price;
  });
}
