/**
 * Separate the confirmed night door (assets-src/world/door-closed.webp)
 * into one lock-free master and one transparent leaf on the same pixel grid.
 * Hardware is cut from the supplied turn-lock photo at native resolution.
 *
 * This does not draw a new door. It does not use door-ajar. It does not
 * enlarge the 300px knob-hardware.png.
 *
 *   node scripts/build-unified-door.mjs
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DOOR_SRC = path.join(ROOT, 'assets-src/world/door-closed.webp');
const HARDWARE_SRC = process.argv[2]
  || '/Users/jeffreytse/.cursor/projects/Users-jeffreytse-pabepabe-website-1/assets/image-fbfe022e-3e1c-43bf-ace9-f0306dae1953.png';

const MASTER_OUT = path.join(ROOT, 'public/assets/world/door-master.webp');
const LEAF_OUT = path.join(ROOT, 'public/assets/world/door-leaf.webp');
const HARDWARE_OUT = path.join(ROOT, 'public/assets/cutouts/knob-hardware-hires.png');

/* Painted silver lock on the 2752×1536 closed plate.
   Bounding box of the bright metal, not the old CSS crop centre. */
const LOCK = { x: 1499, y: 787, rx: 78, ry: 62 };

function idx(w, x, y) { return (y * w + x) * 4; }

/* Measured on door-closed.webp. The slab is nearly frontal: left stile ~1178,
   light gap begins at x=1624, top rail ~210, threshold light begins ~1414.
   The leaf is that slab. The night, the warm gap, and the right jamb stay. */
const LEAF_BOX = { left: 1178, right: 1622, top: 208, bottom: 1412 };

async function buildDoor() {
  const { data, info } = await sharp(DOOR_SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const src = Buffer.from(data);
  const { left, right, top, bottom } = LEAF_BOX;

  const leaf = Buffer.from(src);
  const master = Buffer.from(src);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = idx(W, x, y);
      const inside = x >= left && x <= right && y >= top && y <= bottom;
      if (inside) master[i + 3] = 0;
      else leaf[i + 3] = 0;
    }
  }

  /* Replace the painted lock with the stile directly above it.
     Tight ellipse on the metal only, same columns, no blur. */
  const cx = 1499;
  const cy = 787;
  const rx = 70;
  const ry = 58;
  const shift = 200;
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const i = idx(W, x, y);
      const si = idx(W, x, y - shift);
      if (leaf[i + 3] === 0 || leaf[si + 3] === 0) continue;
      leaf[i] = leaf[si];
      leaf[i + 1] = leaf[si + 1];
      leaf[i + 2] = leaf[si + 2];
    }
  }

  await mkdir(path.dirname(MASTER_OUT), { recursive: true });
  await sharp(master, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 100, effort: 6, lossless: false })
    .toFile(MASTER_OUT);
  await sharp(leaf, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 100, effort: 6 })
    .toFile(LEAF_OUT);

  console.log(JSON.stringify({
    master: [W, H],
    leaf: [W, H],
    leafBox: LEAF_BOX,
    hingeNorm: +(LEAF_BOX.left / W).toFixed(4),
    lock: LOCK,
  }));

  const preview = async (input, file) => {
    await sharp(input).resize(900).flatten({ background: '#b42878' }).jpeg({ quality: 78 }).toFile(file);
  };
  await preview(MASTER_OUT, '/tmp/door-master-preview.jpg');
  await preview(LEAF_OUT, '/tmp/door-leaf-preview.jpg');
  await sharp(LEAF_OUT)
    .extract({ left: LOCK.x - LOCK.rx - 20, top: LOCK.y - LOCK.ry - 20, width: LOCK.rx * 2 + 40, height: LOCK.ry * 2 + 40 })
    .resize(420)
    .flatten({ background: '#222' })
    .jpeg({ quality: 85 })
    .toFile('/tmp/door-leaf-lock.jpg');
}

async function buildHardware() {
  const { data, info } = await sharp(HARDWARE_SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const lum = (x, y) => {
    const i = idx(W, x, y);
    return (data[i] + data[i + 1] + data[i + 2]) / 3;
  };
  /* Centre on the bright disk. Radius stops at the leather, native pixels. */
  let cx = 0;
  let cy = 0;
  let n = 0;
  for (let y = 360; y < 470; y++) {
    for (let x = 340; x < 470; x++) {
      if (lum(x, y) > 150) { cx += x; cy += y; n++; }
    }
  }
  cx = Math.round(cx / n);
  cy = Math.round(cy / n);
  const R = 47;
  const pad = 2;
  const size = (R + pad) * 2;
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sx = Math.round(cx - R - pad + x);
      const sy = Math.round(cy - R - pad + y);
      const o = (y * size + x) * 4;
      const dx = sx - cx;
      const dy = sy - cy;
      const d = Math.hypot(dx, dy);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H || d > R) continue;
      const i = idx(W, sx, sy);
      /* Drop leather that clips the rim. Keep the dark keyhole in the middle. */
      const L = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (d > R - 7 && L < 48) continue;
      out[o] = data[i];
      out[o + 1] = data[i + 1];
      out[o + 2] = data[i + 2];
      out[o + 3] = 255;
    }
  }
  await mkdir(path.dirname(HARDWARE_OUT), { recursive: true });
  await sharp(out, { raw: { width: size, height: size, channels: 4 } }).png().toFile(HARDWARE_OUT);
  const meta = await sharp(HARDWARE_OUT).metadata();
  console.log(JSON.stringify({
    hardware: [meta.width, meta.height],
    centreOnSource: [cx, cy],
    radius: R,
    source: [W, H],
    note: 'Native crop of the supplied 800px turn-lock. Not upscaled.',
  }));
  await sharp(HARDWARE_OUT).resize(400, 400, { fit: 'contain', background: { r: 14, g: 27, b: 61, alpha: 1 } })
    .jpeg({ quality: 85 }).toFile('/tmp/hw-hires-preview.jpg');
}

await buildDoor();
await buildHardware();
