import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { CmsContent } from "@/features/content/cms-content";
import { RelatedProducts } from "@/features/content/related-products";
import { ContentFrame, ContentLoading, ContentPagination, ContentUnavailable, readPage } from "@/features/content/content-frame";
import { localProductHref } from "@/lib/product-links";
import { createStorefrontClient } from "@/lib/sazito-client";
import { cmsTitle, contentRequest, getStoreMenu, getStoreOrigin, storefrontPath, webUrl } from "@/lib/storefront-content";
import { ProductPhoto } from "@/components/storefront/product-media";

type Props = PageProps<"/[...storefront]">;

export default function StorefrontRoute(props: Props) {
  return <Suspense fallback={<ContentLoading />}><StorefrontEntity {...props} /></Suspense>;
}

async function StorefrontEntity({ params, searchParams }: Props) {
  await io();
  const { storefront } = await params;
  if (storefront[0] === "api" || storefront[0] === "_next") notFound();

  const path = storefrontPath(storefront);
  const client = createStorefrontClient();
  if (!client) return <ContentFrame><ContentUnavailable /></ContentFrame>;
  const request = storefront[0] === "blog" ? { ...contentRequest, timeout: 8000, retries: 1 } : contentRequest;
  const [result, menu] = await Promise.all([
    client.entityRoutes.resolve(path, request).catch(() => undefined),
    getStoreMenu(client),
  ]);

  const route = result?.data;
  if (result?.error?.status === 404 || route?.entityType === "unknown") notFound();
  if (!route) return <ContentFrame menu={menu}><ContentUnavailable /></ContentFrame>;
  if (!route.entity || route.entity.enabled === false) notFound();

  if (route.entityType === "product") {
    const href = localProductHref(route.entity.url || path);
    if (!href) notFound();
    redirect(href);
  }

  if (route.entityType === "product_category") {
    const page = readPage((await searchParams).page);
    const products = await client.products.list({ categories: route.entityId, page, pageSize: 24 }, contentRequest)
      .catch(() => undefined);
    if (!products?.data) return <ContentFrame menu={menu}><ContentUnavailable /></ContentFrame>;

    const items = products.data.items.filter(product => product.enabled);
    const storeOrigin = getStoreOrigin();
    return <ContentFrame menu={menu}>
      <h1>{route.entity.name}</h1>
      {items.length ? <ul className="storefront-grid">
        {items.map(product => {
          const href = localProductHref(product.url);
          const photo = product.images?.[0];
          const src = webUrl(photo?.url, storeOrigin)?.href;
          const image = src ? { src, alt: photo?.alt } : undefined;
          return <li key={product.id}>
            {href ? <Link href={href}><ProductPhoto image={image} name={product.name} /><h2>{product.name}</h2></Link>
              : <><ProductPhoto image={image} name={product.name} /><h2>{product.name}</h2></>}
          </li>;
        })}
      </ul> : <p>محصولی برای نمایش در این صفحه وجود ندارد.</p>}
      <ContentPagination path={path} page={page} lastPage={products.data.totalPages} />
    </ContentFrame>;
  }

  const isBlog = route.entityType === "blog_page" || route.entity.cmsPageType === "blog";
  const page = route.entity;
  const base = webUrl(path, getStoreOrigin())?.href;
  const title = cmsTitle(page) || (isBlog ? "نوشتهٔ وبلاگ" : "صفحهٔ محتوایی");
  const html = page.content || page.summary || "";
  return <ContentFrame menu={menu}>
    <article className="cms-article">
      {isBlog && <Link className="content-back" href="/blog">همهٔ نوشته‌ها</Link>}
      <h1>{title}</h1>
      <CmsContent html={html} base={base} />
      {isBlog && <Suspense fallback={null}><RelatedProducts client={client} title={title} html={html} base={base} /></Suspense>}
    </article>
  </ContentFrame>;
}
