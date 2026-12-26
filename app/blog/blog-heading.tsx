import Image from "next/image";

export function BlogHeading() {
  return <header className="blog-heading">
    <Image src="/images/training-campaign.webp" alt="" fill preload
      sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 1200px) calc(100vw - 60px), calc(100vw - 96px)" />
    <div className="blog-heading-copy">
      <h1 className="storefront-section-title">وبلاگ</h1>
      <p>راهنمای انتخاب پوشاک ورزشی و تمرین</p>
    </div>
  </header>;
}
