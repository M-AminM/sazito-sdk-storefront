import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ContentFrame, ContentLoading, ContentPagination, ContentUnavailable, readPage } from "../content-frame";
import { createStorefrontClient } from "../lib/sazito-client";
import { cmsTitle, contentRequest, getStoreMenu, storefrontHref } from "../lib/storefront-content";

export const metadata: Metadata = { title: "وبلاگ | پالس" };
const pageSize = 12;

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return <Suspense fallback={<ContentLoading />}><BlogPosts searchParams={searchParams} /></Suspense>;
}

async function BlogPosts({ searchParams }: Pick<PageProps<"/blog">, "searchParams">) {
  await io();
  const client = createStorefrontClient();
  if (!client) return <ContentFrame><ContentUnavailable /></ContentFrame>;

  const page = readPage((await searchParams).page);
  const [posts, menu] = await Promise.all([
    client.cms.listBlogPosts({ page, pageSize }, contentRequest).catch(() => undefined),
    getStoreMenu(client),
  ]);
  if (!Array.isArray(posts?.data?.items)) return <ContentFrame menu={menu}><ContentUnavailable /></ContentFrame>;

  const items = posts.data.items.flatMap(post => {
    const href = post.url && storefrontHref(post.url);
    const title = cmsTitle(post);
    return post.enabled !== false && title && href ? [{ title, href }] : [];
  });
  const lastPage = Math.ceil(posts.data.total / (posts.data.pageSize || pageSize));

  return <ContentFrame menu={menu}>
    <h1>وبلاگ</h1>
    {items.length ? <ul className="storefront-grid blog-grid">
      {items.map(({ title, href }) => <li key={href}>
        <h2><Link href={href}>{title}</Link></h2>
      </li>)}
    </ul> : <p>نوشته‌ای برای نمایش در این صفحه وجود ندارد.</p>}
    <ContentPagination path="/blog" page={page} lastPage={lastPage} />
  </ContentFrame>;
}
