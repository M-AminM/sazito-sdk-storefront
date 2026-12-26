import { DomUtils, parseDocument } from "htmlparser2";
import type { Metadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/storefront/product-media";
import { ContentPagination, readPage } from "@/features/content/content-frame";
import { createStorefrontClient } from "@/lib/sazito-client";
import { cmsTitle, contentRequest, getStoreOrigin, storefrontHref, webUrl } from "@/lib/storefront-content";
import { BlogHeading } from "./blog-heading";

export const metadata: Metadata = { title: "وبلاگ | پالس" };
const pageSize = 12;
const dateFormat = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "Asia/Tehran" });

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  await io();
  const client = createStorefrontClient();
  const page = readPage((await searchParams).page);
  const posts = await client?.cms.listBlogPosts({ page, pageSize }, contentRequest).catch(() => undefined);
  if (!Array.isArray(posts?.data?.items)) return <div className="blog-index">
    <BlogHeading />
    <div className="blog-state">
      <h2>دریافت نوشته‌ها ممکن نشد</h2>
      <p>لطفاً کمی بعد دوباره تلاش کنید.</p>
      <Link href="/" className="primary-button">بازگشت به فروشگاه</Link>
    </div>
  </div>;

  const items = posts.data.items.flatMap(post => {
    const href = post.url && storefrontHref(post.url);
    const title = cmsTitle(post);
    if (post.enabled === false || !title || !href) return [];
    const text = excerpt(post.summary) || excerpt(post.content);
    const cover = webUrl(post.image?.url, getStoreOrigin())?.href;
    const date = new Date(post.createdAt);
    return [{ title, href, text, cover, date: Number.isFinite(date.getTime()) ? date : undefined }];
  });
  const lastPage = Math.ceil(posts.data.total / (posts.data.pageSize || pageSize));

  return <div className="blog-index">
    <BlogHeading />
    {items.length ? <ul className="blog-post-list" aria-label="نوشته‌های وبلاگ">
      {items.map(({ title, href, text, cover, date }, index) => {
        const titleId = `blog-post-title-${index}`;
        return <li key={href}><article>
          <Link className="blog-post-card" href={href} aria-labelledby={titleId}>
            {cover && <div className="blog-post-cover">
              <Image src={cover} alt="" fill unoptimized sizes="(max-width: 600px) 100vw, 260px" />
            </div>}
            <div className="blog-post-body">
              {date && <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>}
              <h2 id={titleId}><bdi>{title}</bdi></h2>
              {text && <p>{text}</p>}
              <span className="blog-post-action" aria-hidden="true">خواندن نوشته<Icon name="arrow" size={18} /></span>
            </div>
          </Link>
        </article></li>;
      })}
    </ul> : <div className="blog-state"><p>نوشته‌ای برای نمایش در این صفحه وجود ندارد.</p></div>}
    <ContentPagination path="/blog" page={page} lastPage={lastPage} />
  </div>;
}

function excerpt(html?: string) {
  if (!html) return "";
  const { children } = parseDocument(html);
  const text = children.map(node => DomUtils.innerText(node)).join(" ").replace(/\s+/gu, " ").trim();
  if (text.length <= 180) return text;
  const start = text.slice(0, 180);
  return `${start.replace(/\s+\S*$/u, "") || start}…`;
}
