import { parseCatalogQuery } from "@/features/catalog/catalog-query";
import { queryCatalog } from "@/features/catalog/catalog-server";
import { createStorefrontClient } from "@/lib/sazito-client";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const query = parseCatalogQuery(await request.json().catch(() => null));
  if (!query) return Response.json({ error: "فیلترهای محصولات معتبر نیستند." }, { status: 400, headers });
  const client = createStorefrontClient();
  if (!client) return Response.json({ error: "اتصال به فروشگاه تنظیم نشده است." }, { status: 503, headers });

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(24_000)]);
    return Response.json(await queryCatalog(client, query, signal), { headers });
  } catch {
    return Response.json({ error: "دریافت محصولات ممکن نشد. دوباره تلاش کنید." }, { status: 502, headers });
  }
}
