#!/usr/bin/env node
/**
 * Builds web-ready non-product assets from the masters in assets-src/.
 * Product photography is handled by scripts/sync-catalog.mjs.
 *
 *   npm run assets:world
 *
 * Output (committed): public/assets/{world,cutouts,editorial,brand}/
 */
import sharp from 'sharp';
import { mkdir, copyFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'assets-src');
const OUT = path.join(ROOT, 'public/assets');

/* Portrait crop of the 2752×1536 door plates, expressed as a fraction of
   master width. Must match MOBILE_CROP in src/experience/scene.js. */
export const DOOR_MOBILE_CROP = { x: 0.32, w: 0.40 };

async function out(dir) {
  const d = path.join(OUT, dir);
  await mkdir(d, { recursive: true });
  return d;
}

async function webp(input, output, { width, height, quality = 80, crop, alpha = false } = {}) {
  let img = sharp(input);
  if (crop) {
    const meta = await sharp(input).metadata();
    img = img.extract({
      left: Math.round(meta.width * crop.x),
      top: 0,
      width: Math.round(meta.width * crop.w),
      height: meta.height,
    });
  }
  if (width || height) img = img.resize({ width, height, withoutEnlargement: true });
  await img.webp({ quality, alphaQuality: alpha ? 90 : undefined, effort: 6 }).toFile(output);
  console.log('  ✓', path.relative(ROOT, output));
}

async function world() {
  const d = await out('world');
  for (const name of ['door-closed', 'door-ajar']) {
    const src = path.join(SRC, 'world', `${name}.webp`);
    await webp(src, path.join(d, `${name}-2400.webp`), { width: 2400, quality: 80 });
    await webp(src, path.join(d, `${name}-1400.webp`), { width: 1400, quality: 78 });
    await webp(src, path.join(d, `${name}-m.webp`), { crop: DOOR_MOBILE_CROP, height: 1536, quality: 78 });
  }
  await webp(path.join(SRC, 'world/sky-backdrop.webp'), path.join(d, 'sky.webp'), { quality: 80 });
  await webp(path.join(SRC, 'world/sky-backdrop-mobile.webp'), path.join(d, 'sky-m.webp'), { quality: 80 });
  await webp(path.join(SRC, 'world/sky-backdrop-alt.webp'), path.join(d, 'sky-deep.webp'), { quality: 80 });
}

/* The cutouts still carry fragments of their studio floor (white slabs,
   grey shadows) under the object. Scanning up from the bottom of each
   column, clear neutral light pixels until the object itself starts.
   [min channel, max saturation, fraction of height scanned]. Grey objects
   (socket) need the strict setting or their own base would be eaten. */
const FLOOR_CLEANUP = {
  default: [188, 30, 0.2],
  ocarina: [110, 16, 0.3],
  lyre: [110, 16, 0.3],
  'knob-mini': [100, 18, 0.25],
  kalimba: [100, 18, 0.25],
  /* Cream leather sits near the default floor threshold. The source PNG
     is already keyed (references/pb14-products/flute-boston/cream/IMG_5061.png). */
  'flute-boston': [255, 0, 0],
};

async function removeFloor(file, name) {
  const [minT, satT, bandF] = FLOOR_CLEANUP[name] ?? FLOOR_CLEANUP.default;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let top = h;
  let bottom = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
    }
  }
  const band = Math.floor((bottom - top) * bandF);
  for (let x = 0; x < w; x++) {
    for (let y = bottom; y > bottom - band; y--) {
      const i = (y * w + x) * 4;
      if (data[i + 3] <= 20) continue;
      const mn = Math.min(data[i], data[i + 1], data[i + 2]);
      const mx = Math.max(data[i], data[i + 1], data[i + 2]);
      if (mn > minT && mx - mn < satT) data[i + 3] = 0;
      else break;
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } });
}

async function cutouts() {
  const d = await out('cutouts');
  for (const f of await readdir(path.join(SRC, 'cutouts'))) {
    if (!f.endsWith('.png')) continue;
    const name = f.replace('.png', '');
    const img = await removeFloor(path.join(SRC, 'cutouts', f), name);
    const output = path.join(d, `${name}.webp`);
    await img.trim({ threshold: 1 }).resize({ width: 900, withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(output);
    console.log('  ✓', path.relative(ROOT, output));
  }
}

async function editorial() {
  const d = await out('editorial');
  for (const f of await readdir(path.join(SRC, 'editorial'))) {
    const base = f.replace(/\.(jpe?g|png|webp)$/, '');
    await webp(path.join(SRC, 'editorial', f), path.join(d, `${base}-1600.webp`), { width: 1600, quality: 80 });
    await webp(path.join(SRC, 'editorial', f), path.join(d, `${base}-800.webp`), { width: 800, quality: 78 });
  }
}

/* BODY / WORLD product photography (people wearing the objects, scenes).
   Referenced from src/data/products.js as `body/<name>`. */
async function body() {
  const d = await out('body');
  for (const f of await readdir(path.join(SRC, 'body'))) {
    const base = f.replace(/\.(jpe?g|png|webp)$/, '');
    await webp(path.join(SRC, 'body', f), path.join(d, `${base}-1200.webp`), { width: 1200, quality: 80 });
    await webp(path.join(SRC, 'body', f), path.join(d, `${base}-600.webp`), { width: 600, quality: 76 });
  }
}

async function brand() {
  const d = await out('brand');
  for (const f of ['logo-night', 'logo-cream', 'flower-night', 'flower-cream']) {
    await webp(path.join(SRC, 'brand', `${f}.png`), path.join(d, `${f}.webp`), { quality: 90, alpha: true });
  }
  await copyFile(path.join(SRC, 'brand/favicon-32.png'), path.join(OUT, '..', 'favicon-32.png'));
  await copyFile(path.join(SRC, 'brand/apple-touch-icon.png'), path.join(OUT, '..', 'apple-touch-icon.png'));
}

/* Intrinsic dimensions for every generated asset, keyed by
   '<dir>/<base>' (size suffix removed). Lets markup carry width/height. */
async function manifest() {
  const media = {};
  for (const dir of ['world', 'cutouts', 'editorial', 'body', 'brand']) {
    for (const f of (await readdir(path.join(OUT, dir))).sort()) {
      const key = `${dir}/${f.replace(/(-\d+|-m)?\.webp$/, '')}`;
      const { width, height } = await sharp(path.join(OUT, dir, f)).metadata();
      const sizes = (media[key] ??= { sizes: {} }).sizes;
      const label = f.match(/-(\d+|m)\.webp$/)?.[1] ?? 'base';
      sizes[label] = [width, height];
    }
  }
  const file = path.join(ROOT, 'src/data/media.generated.json');
  await writeFile(file, JSON.stringify(media, null, 2) + '\n');
  console.log('  ✓', path.relative(ROOT, file));
}

console.log('Building world / editorial / brand assets');
const only = process.argv.find(a => a.startsWith('--only='))?.split('=')[1];
if (only === 'cutouts') await cutouts();
else if (!process.argv.includes('--manifest-only')) {
  await world();
  await cutouts();
  await editorial();
  await body();
  await brand();
}
await manifest();
