/** Build the product lookup while checking that the public image cache matches the snapshot. */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = JSON.parse(await readFile(path.join(root, 'data/gymshark-home.fa.json'), 'utf8'));
const publicPath = '/images/gymshark/products';
const folder = path.join(root, 'public', publicPath.slice(1));
const filenames = (await readdir(folder)).filter(name => /\.(webp|png|jpe?g)$/i.test(name));
const unclaimed = new Set(filenames.map(name => name.normalize('NFC')));
const ordered = source.products.sort((a, b) => a.handle.localeCompare(b.handle, 'en', { numeric: true }));
for (const product of ordered) {
  if (!product.images.length) throw new Error(`No images for ${product.handle}`);
  for (const image of product.images) {
    const url = new URL(image.src, 'https://local.invalid');
    const pathname = decodeURIComponent(url.pathname).normalize('NFC');
    if (url.origin !== 'https://local.invalid' || path.posix.dirname(pathname) !== publicPath || !unclaimed.delete(path.posix.basename(pathname))) {
      throw new Error(`Missing or repeated cached image for ${product.handle}: ${image.src}`);
    }
  }
}
if (unclaimed.size) throw new Error(`No product data for image: ${[...unclaimed].join(', ')}`);
const products = Object.fromEntries(ordered.map(product => [product.handle, product]));
await writeFile(path.join(root, 'data/products.json'), JSON.stringify(products, null, 2) + '\n');
console.log(`Built ${ordered.length} products with ${filenames.length} cached images.`);
