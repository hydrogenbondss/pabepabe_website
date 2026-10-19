#!/usr/bin/env node
/**
 * Pulls the commerce facts for every product from the PabePabe Shopify store
 * and writes a committed snapshot the site builds from.
 *
 *   npm run sync:catalog              # snapshot + images
 *   npm run sync:catalog -- --no-images
 *
 * Shopify owns: variant ids, variant titles, prices, availability, photography.
 * The repo owns (src/data/products.js): names, series, collection, copy,
 * image curation, merchandising, related products.
 *
 * Output:
 *   src/data/catalog.snapshot.json
 *   public/assets/products/<handle>/<n>-1200.webp  and  <n>-600.webp
 */
import sharp from 'sharp';
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const STORE = process.env.SHOPIFY_STORE_URL || 'https://pabepabeofficial.com';
const ROOT = path.resolve(import.meta.dirname, '..');
const SNAPSHOT = path.join(ROOT, 'src/data/catalog.snapshot.json');
const IMG_DIR = path.join(ROOT, 'public/assets/products');
const MAX_IMAGES = 8;
const withImages = !process.argv.includes('--no-images');

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

/* Shopify Markets geo-prices by request IP. Pin the Hong Kong market so the
   snapshot is always HKD regardless of where the sync runs. */
const MARKET = 'country=HK&currency=HKD';
const CURRENCY = 'HKD';

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'pabepabe-site-sync/1.0', cookie: 'localization=HK; cart_currency=HKD' },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function assertCurrency(handle) {
  const { product } = await fetchJson(`${STORE}/products/${handle}.json?${MARKET}`);
  const currency = product.variants[0]?.price_currency;
  if (currency !== CURRENCY) throw new Error(`Store returned ${currency} prices, expected ${CURRENCY}. Aborting.`);
}

async function fetchAllProducts() {
  const all = [];
  for (let page = 1; ; page++) {
    const { products } = await fetchJson(`${STORE}/products.json?limit=250&page=${page}&${MARKET}`);
    all.push(...products);
    if (products.length < 250) return all;
  }
}

/* An OBJECT shot has a flat, light, low-variance border (studio sweep).
   Anything else is BODY or WORLD; the overlay decides which. */
async function classify(buffer) {
  const { data, info } = await sharp(buffer).resize(64, 64, { fit: 'fill' }).greyscale().raw()
    .toBuffer({ resolveWithObject: true });
  const px = [];
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (x < 4 || y < 4 || x >= info.width - 4 || y >= info.height - 4) px.push(data[y * info.width + x]);
    }
  }
  const mean = px.reduce((a, b) => a + b, 0) / px.length;
  const sd = Math.sqrt(px.reduce((a, b) => a + (b - mean) ** 2, 0) / px.length);
  return mean > 205 && sd < 18 ? 'object' : 'scene';
}

async function saveImage(handle, index, src) {
  const dir = path.join(IMG_DIR, handle);
  await mkdir(dir, { recursive: true });
  const large = path.join(dir, `${index}-1200.webp`);
  const small = path.join(dir, `${index}-600.webp`);
  const url = src.includes('?') ? `${src}&width=1600` : `${src}?width=1600`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const kind = await classify(buffer);
  const img = sharp(buffer).rotate();
  const meta = await img.metadata();
  await img.clone().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(large);
  await img.clone().resize({ width: 600, withoutEnlargement: true }).webp({ quality: 76, effort: 5 }).toFile(small);
  const w = Math.min(1200, meta.width);
  return { kind, w, h: Math.round((meta.height / meta.width) * w) };
}

export function toCents(price) {
  return Math.round(parseFloat(price) * 100);
}

/** One Shopify products.json product → one snapshot entry (pure; tested). */
export function snapshotProduct(p, images) {
  return {
    handle: p.handle,
    shopifyId: p.id,
    title: p.title,
    createdAt: p.created_at,
    options: p.options.map(o => o.name),
    variants: p.variants.map(v => ({
      id: v.id,
      title: v.title,
      options: [v.option1, v.option2, v.option3].filter(Boolean),
      priceCents: toCents(v.price),
      compareAtCents: v.compare_at_price ? toCents(v.compare_at_price) : null,
      available: v.available,
      image: images.find(img => img.shopifyId === v.featured_image?.id)?.file ?? null,
    })),
    images: images.map(({ shopifyId, ...rest }) => rest),
  };
}

async function main() {
  console.log(`Syncing catalog from ${STORE}`);
  const products = await fetchAllProducts();
  await assertCurrency(products[0].handle);
  const out = [];

  for (const p of products) {
    const featuredIds = new Set(p.variants.map(v => v.featured_image?.id).filter(Boolean));
    const picked = p.images.filter((img, i) => i < MAX_IMAGES || featuredIds.has(img.id));

    const images = [];
    for (const [i, img] of picked.entries()) {
      const file = `${i}`;
      let info = { kind: 'object', w: img.width, h: img.height };
      if (withImages) info = await saveImage(p.handle, file, img.src);
      else if (!(await exists(path.join(IMG_DIR, p.handle, `${file}-1200.webp`)))) continue;
      images.push({ file, shopifyId: img.id, variantIds: img.variant_ids, ...info });
    }

    out.push(snapshotProduct(p, images));
    console.log(`  ✓ ${p.handle} — ${p.variants.length} variants, ${images.length} images`);
  }

  out.sort((a, b) => a.handle.localeCompare(b.handle));
  const snapshot = { source: STORE, currency: CURRENCY, syncedAt: new Date().toISOString(), products: out };
  await writeFile(SNAPSHOT, JSON.stringify(snapshot, null, 2) + '\n');
  console.log(`Wrote ${path.relative(ROOT, SNAPSHOT)} (${out.length} products)`);
}

/* Run only as a script, so tests can import the pure mapper. */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
