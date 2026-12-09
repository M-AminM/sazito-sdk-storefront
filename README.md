# فروشگاه فارسی با سازیتو

A Persian, right-to-left storefront foundation built with Next.js and the official Sazito Client SDK.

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
```

Catalog reads and payment callback verification run on the server. The browser checkout uses the public store hostname and retains the shopper's guest cart through the SDK. API keys stay on the server. The homepage requests up to 100 recent products and displays enabled listings. Search, sorting, availability, discounts, and favorites operate on the loaded products. Larger catalogs link to the original store to browse the full collection.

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

## Checkout

An available Sazito variant can be added to the guest cart from its product page. `/checkout` uses the official `@sazito/checkout` component for cart review, shipping, payment, and order confirmation. The SDK's `customFetchApi` sends checkout requests to the same-origin `/api/sazito-checkout` handler. That handler forwards supported checkout operations to Sazito with the configured store domain and optional server-side key. The Sazito handlers at `/checkout/[...callback]` verify `GET` and `POST` returns from payment gateways.

Products that require a product form or booking use their original Sazito page. To test a real checkout, use an enabled Sazito variant with stock, configure your store's shipping and payment methods, and use an HTTPS storefront address reachable by the gateway for the payment return. See the [Sazito checkout guide](https://developers.sazito.com/docs/guides/checkout).

See the [Persian checkout integration guide](docs/sazito-checkout.md) for the guest cart flow, CORS troubleshooting, server transport, and deployment checks.

The homepage follows a campaign-led retail layout with a compact navigation header and expandable shop menu, a wide campaign banner, horizontal product shelves with optional filters, four collection tiles, a second campaign banner, tabbed shopping guides, and a white multi-column footer. The product details page retains its gallery and purchase layout. The campaign hero is generated and stored locally; the secondary campaign photo is bundled from Unsplash. Sample product photos load from Unsplash. Live product images come from your store. Vazirmatn is licensed under the SIL Open Font License (see `public/fonts/OFL.txt`).

## Checks

```bash
npm run lint
npm run build
```

The storefront uses native CSS, so the Tailwind Turbopack loader is not required.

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
