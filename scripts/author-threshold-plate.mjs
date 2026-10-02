/**
 * Authored threshold plate. One camera, one light.
 * Geometric only — no photographic door, no generated bag, no second lock.
 * Contact sheet is written under build/ and is not for commit.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const W = 2400;
const H = 1350;
const LEAF = { x: 900, y: 140, w: 720, h: 1000 };
const root = path.resolve(import.meta.dirname, '..');
const world = path.join(root, 'public/assets/world');
const backup = path.join(root, 'build/door-backup');

mkdirSync(backup, { recursive: true });
for (const name of ['door-master.webp', 'door-leaf.webp']) {
  const stamped = path.join(backup, name.replace('.webp', '-20261002-before-replace.webp'));
  const src = path.join(world, name);
  if (!existsSync(stamped) && existsSync(src)) copyFileSync(src, stamped);
}

const night = `
  <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#12245A"/>
    <stop offset="1" stop-color="#0E1B3D"/>
  </linearGradient>
  <radialGradient id="moon" cx="20%" cy="16%" r="16%">
    <stop offset="0" stop-color="#F5EFDD" stop-opacity="0.16"/>
    <stop offset="1" stop-color="#F5EFDD" stop-opacity="0"/>
  </radialGradient>`;

function masterSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${night}</defs>
  <rect width="${W}" height="${H}" fill="url(#night)"/>
  <rect width="${W}" height="${H}" fill="url(#moon)"/>
  <rect x="882" y="220" width="18" height="780" fill="#F5EFDD"/>
  <rect x="900" y="140" width="720" height="1000" fill="#0E1B3D"/>
  <line x1="120" y1="1240" x2="760" y2="1240" stroke="#F5EFDD" stroke-opacity="0.42" stroke-width="1"/>
  <line x1="1620" y1="60" x2="1620" y2="1320" stroke="#F5EFDD" stroke-opacity="0.72" stroke-width="1"/>
</svg>`;
}

function leafSvg() {
  const { x, y, w, h } = LEAF;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#12245A"/>
  <rect x="${x}" y="${y}" width="6" height="${h}" fill="#F5EFDD"/>
  <rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 36}" fill="none" stroke="#F5EFDD" stroke-opacity="0.8" stroke-width="1"/>
</svg>`;
}

function openSvg(angle) {
  const rad = (angle * Math.PI) / 180;
  const leafW = Math.max(8, LEAF.w * Math.cos(rad));
  const edge = 4 + 14 * Math.sin(rad);
  const { x, y, h } = LEAF;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${night}</defs>
  <rect width="${W}" height="${H}" fill="url(#night)"/>
  <rect width="${W}" height="${H}" fill="url(#moon)"/>
  <rect x="882" y="220" width="18" height="780" fill="#F5EFDD"/>
  <rect x="900" y="140" width="720" height="1000" fill="#0E1B3D"/>
  <line x1="120" y1="1240" x2="760" y2="1240" stroke="#F5EFDD" stroke-opacity="0.42" stroke-width="1"/>
  <line x1="1620" y1="60" x2="1620" y2="1320" stroke="#F5EFDD" stroke-opacity="0.72" stroke-width="1"/>
  <rect x="${x}" y="${y}" width="${edge.toFixed(2)}" height="${h}" fill="#F5EFDD"/>
  <rect x="${(x + edge).toFixed(2)}" y="${y}" width="${Math.max(1, leafW - edge).toFixed(2)}" height="${h}" fill="#12245A"/>
  <rect x="${(x + edge + 12).toFixed(2)}" y="${y + 18}" width="${Math.max(1, leafW - edge - 28).toFixed(2)}" height="${h - 36}" fill="none" stroke="#F5EFDD" stroke-opacity="0.8" stroke-width="1"/>
</svg>`;
}

async function webp(svg, file) {
  await sharp(Buffer.from(svg)).webp({ quality: 86, alphaQuality: 100 }).toFile(file);
}

await webp(masterSvg(), path.join(world, 'door-master.webp'));
await webp(leafSvg(), path.join(world, 'door-leaf.webp'));

const angles = [0, 15, 35, 55, 68];
const panels = await Promise.all(angles.map(async (angle) => {
  const buf = await sharp(Buffer.from(openSvg(angle))).resize(480, 270).png().toBuffer();
  return buf;
}));
const sheet = sharp({
  create: { width: 480 * angles.length, height: 270, channels: 3, background: '#0E1B3D' },
});
await sheet.composite(panels.map((input, i) => ({ input, left: i * 480, top: 0 }))).png()
  .toFile(path.join(root, 'build/door-contact-sheet.png'));

const cutout = path.join(root, 'public/assets/cutouts/knob-mini.webp');
const bagW = 340;
const meta = await sharp(cutout).metadata();
const bagH = Math.round(bagW * (meta.height / meta.width));
const frameW = 1600;
const frameH = 900;
const seam = 520;
const bag = await sharp(cutout).resize(bagW, bagH).toBuffer();
const ground = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${frameW}" height="${frameH}" viewBox="0 0 ${frameW} ${frameH}">
  <defs>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12245A"/>
      <stop offset="1" stop-color="#0E1B3D"/>
    </linearGradient>
  </defs>
  <rect width="${frameW}" height="${seam}" fill="url(#night)"/>
  <rect y="${seam}" width="${frameW}" height="${frameH - seam}" fill="#F5F4F2"/>
  <line x1="0" y1="${seam}" x2="${frameW}" y2="${seam}" stroke="#12245A" stroke-opacity="0.35" stroke-width="1"/>
</svg>`);
await sharp(ground)
  .composite([{ input: bag, left: Math.round((frameW - bagW) / 2), top: seam - bagH + 36 }])
  .webp({ quality: 86 })
  .toFile(path.join(root, 'public/assets/film/dev/match-last.webp'));

const masterMeta = await sharp(path.join(world, 'door-master.webp')).metadata();
const leafMeta = await sharp(path.join(world, 'door-leaf.webp')).metadata();
console.log(JSON.stringify({
  master: masterMeta,
  leaf: leafMeta,
  bag: { w: meta.width, h: meta.height },
  contact: 'build/door-contact-sheet.png',
}, null, 2));
