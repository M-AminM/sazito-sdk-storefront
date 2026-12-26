import { DomUtils, parseDocument } from "htmlparser2";
import Link from "next/link";
import type { SazitoClient } from "@sazito/client-sdk";
import { CatalogPhoto } from "@/features/catalog/product-card";
import { normalizeSearch } from "@/features/catalog/filters";
import { productKindsIn, toCatalogProduct, type CatalogProduct } from "@/features/catalog/product";
import { contentRequest, getStoreOrigin, storefrontHref } from "@/lib/storefront-content";

const limit = 4;

export async function RelatedProducts({ client, title, html, base }: {
  client: SazitoClient; title: string; html: string; base?: string;
}) {
  const document = parseDocument(html);
  const normalized = (text: string) => normalizeSearch(text).replace(/[،؛؟.!:()]/gu, " ");
  const titleKinds = productKindsIn(normalized(title));
  const bodyKinds = productKindsIn(normalized(document.children.map(node => DomUtils.innerText(node)).join(" ")));
  const mentioned = [...new Set([...titleKinds, ...bodyKinds])];
  const linkedPaths = [...new Set(DomUtils.getElementsByTagName("a", document.children)
    .map(node => storefrontHref(node.attribs.href ?? "", base))
    .filter((href): href is string => Boolean(href?.startsWith("/products/")))
    .map(href => href.split(/[?#]/, 1)[0].slice("/products".length)))].slice(0, limit);
  if (!mentioned.length && !linkedPaths.length) return null;

  const origin = getStoreOrigin();
  const [linked, catalog] = await Promise.all([
    Promise.all(linkedPaths.map(async path => {
      const { data } = await client.products.get(path, contentRequest).catch(() => ({ data: undefined }));
      if (!data?.enabled || data.id === undefined) return null;
      return toCatalogProduct({ ...data, id: data.id, imageCount: data.images?.length ?? 0 }, origin);
    })),
    mentioned.length ? client.products.list({ page: 1, pageSize: 100, sort: "newest" }, contentRequest).catch(() => undefined) : undefined,
  ]);
  const candidates = (catalog?.data?.items ?? []).flatMap(item => {
    if (!item.enabled) return [];
    const product = toCatalogProduct(item, origin);
    return product.kind && mentioned.includes(product.kind) && product.href ? [product] : [];
  }).sort((a, b) => Number(a.soldOut) - Number(b.soldOut));
  const byId = new Map<number, CatalogProduct>();
  const picksByKind = mentioned.map(kind => candidates.find(product => product.kind === kind && !product.soldOut)
    ?? candidates.find(product => product.kind === kind));
  for (const product of [...linked, ...picksByKind, ...candidates]) {
    if (product?.href && !byId.has(product.id)) byId.set(product.id, product);
    if (byId.size >= limit) break;
  }
  const products = [...byId.values()];
  if (!products.length) return null;

  return <section className="article-products" aria-labelledby="article-products-title">
    <h2 id="article-products-title">محصولات مرتبط</h2>
    <ul className="article-product-grid">
      {products.map(product => <li key={product.id}>
        <Link href={product.href!}>
          <div aria-hidden="true"><CatalogPhoto product={product} /></div>
          <strong><bdi>{product.name}</bdi></strong>
          {product.soldOut && <span>ناموجود</span>}
        </Link>
      </li>)}
    </ul>
  </section>;
}
