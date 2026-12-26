# پالس | فروشگاه فارسی با سازیتو

A Persian, right-to-left storefront built with Next.js, shadcn/ui, and the official Sazito Client SDK.

## Run locally

Use Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open the local address printed by Next.js.

## Homepage content source

The homepage and product detail pages read the catalog from the configured Sazito store. Product titles, photos, descriptions, prices, variants, and stock come from Sazito. Old `/products/gymshark/<slug>` links look up the same slug in Sazito.

The header uses the configured store’s published `headermenu`, including submenus. Set `SAZITO_HEADER_MENU_IDENTIFIER` if your store’s menu has a different identifier. Publish content pages and blog posts in the Sazito dashboard and use their published paths in menu links. The storefront keeps those paths local, and `/blog` lists published posts. If the menu is empty or temporarily unavailable, the header shows the default storefront navigation.

See the [Persian storefront integration guide](docs/sazito-storefront.md) for product cards, detail pages, pagination, navigation, and CMS pages.

## Connect your store

Create `.env.local` with your store hostname, without a protocol or path:

```dotenv
SAZITO_STORE_DOMAIN=your-store.sazito.com
# Set to the storefront origin if a proxy or Next.js reports a different origin in callbacks:
# SAZITO_CHECKOUT_ORIGIN=https://shop.example.com
# Optional, if your storefront requires a key:
# SAZITO_API_KEY=your-api-key
# Optional URL for your hosted newsletter signup form:
# STOREFRONT_NEWSLETTER_URL=https://example.com/subscribe
```

Catalog reads and payment callback verification run on the server. The browser checkout uses the public store hostname and retains the shopper's guest cart through the SDK. API keys stay on the server. The homepage loads recent products for the initial shelf and shopping tools. The catalog paginates through Sazito, and search, category, price, stock, discount, sorting, and favorites can reach products beyond the initial batch.

Without a store domain, the homepage displays a Persian configuration error. If Sazito fails to respond, the storefront shows a Persian error state.

## Included

- Responsive Persian UI with RTL layout and Persian digits.
- Locally hosted Vazirmatn font; no font requests to third parties.
- Product search with Arabic/Persian character normalization.
- Price and name sorting, stock and discount filters.
- Favorites saved in this browser using local storage.
- Direct product cards that open local product details pages.
- Local Persian product pages at `/products/[...path]`, with an image gallery, variant selection, stock and pricing, descriptions, and specifications.
- Loading, empty, missing-image, and API error states.

## Product reviews

Product pages show the reviews published by Sazito, including ratings and review photos. When both Tajrobe review flags are enabled in Sazito, the order details page opens the official hosted review form for that order. See the [Sazito feedback guide](https://developers.sazito.com/docs/api-reference/feedbacks).

## Checkout

An available Sazito variant can be added to the guest cart from its product page. `/checkout` uses the official `@sazito/checkout` component for cart review, shipping, payment, and order confirmation. The SDK's `customFetchApi` sends checkout requests to the same-origin `/api/sazito-checkout` handler. That handler forwards supported checkout operations to Sazito with the configured store domain and optional server-side key. The Sazito handlers at `/checkout/[...callback]` verify `GET` and `POST` returns from payment gateways. Checkout results link to `/orders/[id]` when Sazito returns an order identifier. The order page passes both values to Sazito on the server and serves order information with no caching or indexing.

Products that require a product form or booking use their original Sazito page. To test a real checkout, use an enabled Sazito variant with stock, configure your store's shipping and payment methods, and use an HTTPS storefront address reachable by the gateway for the payment return. See the [Sazito checkout guide](https://developers.sazito.com/docs/guides/checkout).

See the [Persian checkout integration guide](docs/sazito-checkout.md) for the guest cart flow, CORS troubleshooting, server transport, and deployment checks.

The Pulse storefront includes a photographic campaign carousel, light and dark themes, a style quiz, a size finder, outfit and gym bag builders, and swipe-to-save browsing. The shopping tools use live products and ask shoppers to select actual purchasable variants. The size finder gives an approximate recommendation. Newsletter signup links to a hosted form when `STOREFRONT_NEWSLETTER_URL` is configured.

## Project structure

- `app/` contains Next.js routes, layouts, and route handlers.
- `components/ui/` contains shadcn primitives. Add components with `npx shadcn add <component>`.
- `components/storefront/` contains the storefront header, footer, theme provider, and shared product media.
- `features/` contains the catalog, product details, storefront content, and checkout integration.
- `lib/` contains the server-side Sazito access and shared utilities.
- `styles/` contains the shared storefront styles, shopping tools, and dark mode. Vazirmatn is hosted locally under the SIL Open Font License.

## Checks

```bash
npm run lint
npm run build
```

## References

- [Sazito developer docs](https://developers.sazito.com/)
- [Products API](https://developers.sazito.com/docs/api-reference/products)

Visual assets and generation prompt are documented in `public/images/ASSETS.md`.

## Import archive

The Gymshark JSON files and local photos are retained as source assets for catalog imports. Filenames in `public/images/gymshark/products/` use the Persian product title and image number, with the Persian color added when products share a title.

After importing or recaching products, regenerate the object:

```bash
node scripts/build-products-object.mjs
```
