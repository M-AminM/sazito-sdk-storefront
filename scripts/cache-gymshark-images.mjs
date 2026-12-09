/** Cache the public snapshot's product images so the UI doesn't depend on CDN access. */
import { copyFile, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const dataFile = path.join(root, 'data/gymshark-home.fa.json');
const content = JSON.parse(await readFile(dataFile, 'utf8'));
const publicPath = '/images/gymshark/products';
const directory = path.join(root, 'public', publicPath.slice(1));
await mkdir(directory, { recursive: true });
const filenameLabel = value => value.normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim();
const titleCounts = new Map();
for (const product of content.products) {
  const title = filenameLabel(product.name);
  titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
}
const jobs = content.products.flatMap(product => {
  const title = filenameLabel(product.name);
  const label = titleCounts.get(title) > 1 ? `${title} - ${filenameLabel(product.color)}` : title;
  return product.images.map((image, index) => ({ image, filename: `${label} - ${index + 1}.webp` }));
});
if (new Set(jobs.map(job => job.filename)).size !== jobs.length) {
  throw new Error('Multiple product images have the same filename');
}
let cursor = 0;
let completed = 0;

async function isCached(filename) {
  try {
    if (!(await stat(filename)).size) return false;
    await sharp(filename).metadata();
    return true;
  } catch {
    return false;
  }
}

async function cache(job) {
  const destination = path.join(directory, job.filename);
  const source = job.image.sourceUrl || job.image.src;
  const url = new URL(source);
  if (url.protocol !== 'https:' || url.hostname !== 'cdn.shopify.com') throw new Error('Unsupported product image host');
  let cached = await isCached(destination);
  if (!cached && job.image.src.startsWith(`${publicPath}/`)) {
    const previousPath = decodeURIComponent(new URL(job.image.src, 'https://local.invalid').pathname);
    const previousFile = path.join(directory, path.posix.basename(previousPath));
    if (path.posix.dirname(previousPath) === publicPath && previousFile !== destination && await isCached(previousFile)) {
      await copyFile(previousFile, destination);
      cached = true;
    }
  }
  if (!cached) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`Image response ${response.status}`);
        const input = Buffer.from(await response.arrayBuffer());
        await sharp(input).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 84 }).toFile(destination);
        lastError = undefined;
        break;
      } catch (error) { lastError = error; }
    }
    if (lastError) throw lastError;
  }
  job.image.sourceUrl = source;
  const revision = createHash('sha256').update(await readFile(destination)).digest('hex').slice(0, 12);
  job.image.src = `${publicPath}/${encodeURIComponent(job.filename)}?v=${revision}`;
  completed++;
  if (completed % 10 === 0 || completed === jobs.length) process.stdout.write(`Cached ${completed}/${jobs.length} product images\n`);
}
await Promise.all(Array.from({ length: 4 }, async () => {
  while (cursor < jobs.length) await cache(jobs[cursor++]);
}));
// Only switch the snapshot to local URLs once every requested image is valid.
await writeFile(dataFile, JSON.stringify(content, null, 2) + '\n');
