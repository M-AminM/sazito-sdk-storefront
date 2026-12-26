"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    heart: <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.2a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z" />,
    bag: <><path d="M5 7h14l1 14H4L5 7Z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
    arrow: <path d="M20 12H4m6-6-6 6 6 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v10l9 5 9-5V8M12 13v10M7.5 5.5l9 5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    "arrow-back": <path d="M4 12h16m-6-6 6 6-6 6" />,
    "chevron-previous": <path d="m8 4 8 8-8 8" />,
    "chevron-next": <path d="m16 4-8 8 8 8" />,
    "chevron-down": <path d="m5 9 7 7 7-7" />,
    filter: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="8" cy="6" r="2" fill="white" /><circle cx="16" cy="12" r="2" fill="white" /><circle cx="10" cy="18" r="2" fill="white" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
    truck: <><path d="M2 5h12v13H2V5Zm12 5h4l4 4v4h-8" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.bolt}</svg>;
}

export function BrandMark() {
  return (
    <svg className="brand-mark" width="38" height="29" viewBox="5 3 38 41" fill="none" aria-hidden="true">
      <path
        fill="#fef7e9"
        fillRule="evenodd"
        stroke="#9b816a"
        strokeLinejoin="round"
        d="M16 14.5V13a8 8 0 0 1 16 0v1.5h2.5a3.5 3.5 0 0 1 3.5 3.1l3 20.3a3.5 3.5 0 0 1-3.5 4.1h-27a3.5 3.5 0 0 1-3.5-4.1l3-20.3a3.5 3.5 0 0 1 3.5-3.1H16Zm3 0h10V13a5 5 0 0 0-10 0v1.5Z"
      />
      <path fill="#e00000" d="M8.5 28H16l5.5-9 4.2 12.4 4.5-6.7 2.5 3.3h6.8l.5 3h-8.8l-1-1.6-5.3 8-4.3-12.6-3 6.2H8l.5-3Z" />
    </svg>
  );
}

export function ProductPhoto({ image, name, eager = false }: { image?: { src: string; alt?: string }; name: string; eager?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  if (!image || failedSrc === image.src) {
    return <div className="product-photo">
      <div className="photo-fallback"><Icon name="box" size={36} /><span>تصویر محصول در دسترس نیست</span></div>
    </div>;
  }

  const src = retry ? `${image.src}${image.src.includes("?") ? "&" : "?"}retry=${retry}` : image.src;
  return <div className="product-photo">
    {eager && loadedSrc !== src && <span className="product-photo-loading" aria-hidden="true" />}
    <Image key={src} src={src} alt={image.alt || name} fill unoptimized
      sizes={eager ? "(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 60vw" : "(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined}
      onLoad={eager ? () => setLoadedSrc(src) : undefined}
      onError={() => {
        if (retry === 0) setRetry(1);
        else setFailedSrc(image.src);
      }}
    />
  </div>;
}
