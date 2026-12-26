import "server-only";

import type { SazitoClient } from "@sazito/client-sdk";
import { getStoreOrigin, webUrl } from "@/lib/storefront-content";

const reviewPageSize = 6;
const options = { timeout: 5000, retries: 0, cache: false } as const;

export async function readProductReviews(client: SazitoClient, productId: number, page = 1, signal?: AbortSignal) {
  const result = await client.feedbacks.getProductReviews(productId, {
    pageNumber: page,
    pageSize: reviewPageSize,
  }, { ...options, signal }).catch(() => undefined);
  const data = result?.error ? undefined : result?.data;
  if (!data || !Array.isArray(data.entities)) return null;

  const total = Number.isSafeInteger(data.totalCount) && data.totalCount >= data.entities.length ? data.totalCount : data.entities.length;
  const pageSize = Number.isSafeInteger(data.pageSize) && data.pageSize > 0 ? data.pageSize : reviewPageSize;
  const average = Number.isFinite(data.averageRate) ? Math.min(5, Math.max(0, data.averageRate)) : 0;

  return {
    items: data.entities.map(review => ({
      name: review.isAnonymous ? "" : [review.userFirstName, review.userLastName].filter(Boolean).join(" ").trim(),
      rate: review.productRate,
      date: review.createdAt,
      text: review.text,
      owner: review.owner === true,
      recommendation: review.recommendationStatus,
      pros: Array.isArray(review.pros) ? review.pros : [],
      cons: Array.isArray(review.cons) ? review.cons : [],
      photos: (Array.isArray(review.attachments) ? review.attachments : []).flatMap(attachment => {
        const url = webUrl(attachment?.serveUrl, getStoreOrigin());
        return url ? [url.href] : [];
      }),
    })),
    average,
    total,
    page,
    lastPage: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export type ProductReviewsPage = NonNullable<Awaited<ReturnType<typeof readProductReviews>>>;

export async function getOrderReviewUrl(client: SazitoClient, orderIdentifier?: string) {
  const token = orderIdentifier?.trim();
  const origin = getStoreOrigin();
  if (!token || !origin) return;
  const result = await client.general.getInfo(options).catch(() => undefined);
  const settings = result?.error ? undefined : result?.data?.settings;
  if (settings?.features?.tajrobeEnabled !== true || settings.tajrobe?.enabled !== true) return;
  return webUrl(`/review/${encodeURIComponent(token)}`, origin)?.href;
}
