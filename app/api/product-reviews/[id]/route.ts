import { readProductReviews } from "@/features/reviews/review-data";
import { createStorefrontClient } from "@/lib/sazito-client";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request, { params }: RouteContext<"/api/product-reviews/[id]">) {
  const productId = Number((await params).id);
  const page = Number(new URL(request.url).searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(productId) || productId <= 0 || !Number.isSafeInteger(page) || page <= 0) {
    return Response.json({ error: "درخواست دیدگاه‌ها معتبر نیست." }, { status: 400, headers });
  }

  const client = createStorefrontClient();
  const reviews = client ? await readProductReviews(client, productId, page, request.signal) : null;
  if (!reviews) return Response.json({ error: "دریافت دیدگاه‌ها ممکن نشد." }, { status: 502, headers });
  return Response.json(reviews, { headers });
}
