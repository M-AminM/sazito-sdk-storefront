# راهنمای تسویه‌حساب سازیتو در Next.js

از صفحهٔ محصول، تنوع انتخاب‌شده را به سبد سازیتو اضافه کنید. همان کلاینت SDK سبد را در `/checkout` بازیابی می‌کند. کامپوننت رسمی `SazitoCheckoutPage` مراحل سبد، ارسال، پرداخت و نمایش نتیجه را اجرا می‌کند. در این پروژه، درخواست‌های مرورگر از مسیر هم‌مبدأ Next.js به سازیتو می‌رسند. [راهنمای رسمی Checkout](https://developers.sazito.com/docs/guides/checkout)

## ۱. ساخت و بازیابی سبد مهمان

1. در صفحهٔ محصول، `variant.id` تنوع انتخاب‌شده را از پاسخ `client.products.get()` بردارید. کاربر تعداد را انتخاب می‌کند و سازیتو قیمت و موجودی نهایی را تعیین می‌کند.
2. برای محصول معمولی، `client.cart.addItem(variantId, quantity)` را فراخوانی کنید. SDK در اولین افزودن، سبد را می‌سازد و شناسهٔ مهمان را ذخیره می‌کند. اگر محصول به اطلاعات تکمیلی یا رزرو نیاز دارد، از قرارداد `addItemWithAttributes` و فیلدهای مربوط به همان محصول استفاده کنید.
3. تنها پس از دریافت سبد موفق به `/checkout` بروید. همان نمونهٔ SDK را از طریق `SazitoProvider` در صفحهٔ محصول و تسویه‌حساب استفاده کنید. در همین مرورگر، SDK می‌تواند شناسهٔ ذخیره‌شده را هنگام تازه‌سازی صفحه بازیابی کند. افزودن دوم باید همان سبد را به‌روزرسانی کند.
4. اگر سبد از نشست دیگری بازیابی می‌شود، شناسهٔ معتبر آن نشست را به‌صورت `credentials={{ cart: { identifier } }}` به `SazitoCheckoutPage` بدهید. شناسهٔ سبد مهمان را در URL عمومی، لاگ یا ابزار تحلیل قرار ندهید. [راهنمای Cart](https://developers.sazito.com/docs/api-reference/cart#add-item) · [تنظیم credentials در Checkout](https://developers.sazito.com/docs/guides/checkout#checkoutcredentials)

نمونهٔ کوتاه برای صفحهٔ محصول، با `client` مشترک و `router` از Next.js:

```tsx
const result = await client.cart.addItem(variantId, quantity);

if (result.error) {
  setError("افزودن به سبد خرید انجام نشد. دوباره تلاش کنید.");
  return;
}

router.push("/checkout");
```

پیاده‌سازی پروژه کنترل تعداد، وضعیت در حال ارسال و نمایش خطا را هم دارد. [دکمهٔ افزودن به سبد](../features/products/product-details.tsx) · [صفحهٔ تسویه‌حساب](../app/checkout/screen.tsx)

## ۲. تشخیص خطای CORS

در تب **Network** مرورگر، درخواست `OPTIONS` و درخواست اصلی `POST` را جداگانه بررسی کنید. درخواست زیر پیش‌پرواز ساخت سبد را برای محیط محلی بازسازی می‌کند. مقدار `Origin` را با مبدأ واقعی فرانت‌اند، شامل پورت، جایگزین کنید. [راهنمای پیش‌پرواز CORS](https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request)

```bash
curl -i -X OPTIONS 'https://sdk.sazito.com/api/v2/carts' \
  -H 'Origin: http://localhost:3000' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,x-domain'
```

| نتیجه | اقدام |
| --- | --- |
| `OPTIONS` با `401` یا `403` برمی‌گردد یا هدر اجازهٔ مبدأ را ندارد | مرورگر `POST` را ارسال نمی‌کند. برای اتصال مستقیم، سازیتو باید مبدأ، متد `POST` و هدرهای درخواستی را در پاسخ پیش‌پرواز مجاز کند. |
| `OPTIONS` موفق است و `POST` با `401` برمی‌گردد | احراز هویت درخواست اصلی و تنظیم فروشگاه را بررسی کنید. |
| مرورگر به مسیر محلی می‌رسد و آن مسیر `401` می‌دهد | پاسخ بالادستی و تنظیم `SAZITO_STORE_DOMAIN` و `SAZITO_API_KEY` را سمت سرور بررسی کنید. |

در تست این پروژه، `OPTIONS /api/v2/carts` از `localhost`، `127.0.0.1` و دامنهٔ خود فروشگاه با `401` و بدون `Access-Control-Allow-Origin` برگشت. پاسخ از CDN رسید. همان پاسخ برای تعیین اینکه CDN یا API پشت آن `401` را صادر کرده کافی نبود. [راهنمای عیب‌یابی سازیتو](https://developers.sazito.com/docs/guides/troubleshooting)

## ۳. انتقال درخواست‌ها از مسیر هم‌مبدأ Next.js

`customFetchApi` یک گزینهٔ رسمی SDK برای جایگزینی `fetch` است. در این پروژه، `CheckoutProvider` با همین گزینه درخواست‌هایی را که SDK برای `sdk.sazito.com` می‌سازد، به `/api/sazito-checkout` روی مبدأ فروشگاه می‌فرستد. برای نمونه، `POST /api/v2/carts` در سمت مرورگر به `POST /api/sazito-checkout/api/v2/carts` تبدیل می‌شود. [تنظیمات SDK](https://developers.sazito.com/docs/getting-started/configuration#fields-all-config-keys) · [کد CheckoutProvider](../features/checkout/checkout-provider.tsx)

```text
مرورگر → /api/sazito-checkout → https://sdk.sazito.com
```

Route Handler مقصد را روی میزبان سازیتو ثابت می‌کند و فقط ترکیب‌های متد و مسیر مورد استفادهٔ تسویه‌حساب را می‌پذیرد. هدر `x-domain` و کلید اختیاری `Sazito-API-Key` از تنظیمات سرور می‌آیند. پارامترهای درخواست و بدنه به سازیتو می‌رسند و پاسخ با `Cache-Control: no-store` برمی‌گردد. مسیر مهمان عمومی است و کنترل دسترسی به سبد و فاکتور همچنان به شناسه‌های همان نشست و اعتبارسنجی سازیتو وابسته است. [کد Route Handler](../app/api/sazito-checkout/[...path]/route.ts)

```dotenv
SAZITO_STORE_DOMAIN=your-store.sazito.com
# در صورت نیاز فروشگاه
# SAZITO_API_KEY=your-server-only-key
```

پیشنهاد تکمیل مسیر دریافت کلید در پنل و نام‌گذاری متغیر محیطی در [راهنمای کاتالوگ و صفحات فروشگاه](sazito-storefront.md) آمده است.

برای بررسی اتصال، در Network مطمئن شوید درخواست ساخت سبد از مبدأ خود فروشگاه ارسال می‌شود و در هدرهای مرورگر `Sazito-API-Key` وجود ندارد. اگر SDK به مسیر جدیدی نیاز داشت، متد و مسیر دقیق همان عملیات را پس از بررسی قرارداد سازیتو به Route Handler اضافه کنید. [راهنمای Next.js سازیتو](https://developers.sazito.com/docs/guides/nextjs#1-shared-sdk-files)

## ۴. تست و استقرار پرداخت

1. با یک تنوع فعال و موجود شروع کنید. ساخت سبد تازه، افزودن محصول دوم، تغییر تعداد، حذف و بازیابی پس از تازه‌سازی صفحه را بررسی کنید. سپس آدرس، روش ارسال و نمایش روش‌های پرداخت را بررسی کنید.
2. در محیط تست، مسیر بازگشت از درگاه را با هر دو متد `GET` و `POST` بررسی کنید. `SazitoCheckout` در `/checkout/[...callback]` نتیجه را سمت سرور بررسی می‌کند و کاربر را به صفحهٔ تسویه‌حساب برمی‌گرداند. [مسیر بازگشت از درگاه](https://developers.sazito.com/docs/guides/checkout#4-add-the-payment-callback-route) · [کد بازگشت در پروژه](../app/checkout/[...callback]/route.ts)
3. حالت‌های موفق، ناموفق و «در انتظار، سپس موفق» را با دادهٔ آزمایشی بررسی کنید. در حالت در انتظار، بررسی دوره‌ای وضعیت باید تا رسیدن به نتیجه ادامه پیدا کند. در حالت موفق، نتیجه باید پس از بازگشت به `/checkout` نمایش داده شود. [دموی پرداخت شبیه‌سازی‌شده](https://developers.sazito.com/docs/guides/checkout#test-the-return-flow-with-mock-data)
4. برای تست درگاه، آدرس عمومی HTTPS را که درگاه به آن دسترسی دارد ثبت کنید. اگر پراکسی یا Next.js آدرس دیگری را در درخواست بازگشت گزارش می‌کند، متغیر `SAZITO_CHECKOUT_ORIGIN` را روی مبدأ عمومی همین فرانت‌اند قرار دهید. صفحهٔ بازگشت و `/checkout` باید مبدأ یکسان داشته باشند تا مرورگر بتواند نتیجه را از `sessionStorage` بازیابی کند. [سازوکار بازگشت از درگاه](https://developers.sazito.com/docs/guides/checkout#payment-gateway-return)

در این پروژه، مسیر هم‌مبدأ با سبد و فاکتور شبیه‌سازی‌شده تا مرحلهٔ ارسال و با درخواست‌های فقط‌خواندنی سازیتوی واقعی بررسی شده است. پرداخت واقعی به تست جداگانه روی فروشگاه و درگاه مستقر نیاز دارد.
