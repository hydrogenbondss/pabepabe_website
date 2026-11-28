import MEDIA from '../data/media.generated.json';

/**
 * Resolves an image reference to URLs + intrinsic size.
 *
 *   product image   { handle, file: '3', w, h }  → /assets/products/<handle>/3-{1200,600}.webp
 *   asset reference 'body/lyre-bag-b'           → /assets/body/lyre-bag-b-{1200,600}.webp
 *                   'editorial/hero-campaign'   → /assets/editorial/hero-campaign-{1600,800}.webp
 */
export function productImage(handle, img) {
  const base = `/assets/products/${handle}/${img.file}`;
  return {
    src: `${base}-1200.webp`,
    srcset: `${base}-600.webp 600w, ${base}-1200.webp ${img.w}w`,
    w: img.w,
    h: img.h,
    kind: img.kind,
  };
}

export function assetImage(ref) {
  const entry = MEDIA[ref];
  if (!entry) return null;
  const labels = Object.keys(entry.sizes).filter(l => /^\d+$/.test(l)).sort((a, b) => a - b);
  const largest = labels.at(-1);
  const [w, h] = entry.sizes[largest];
  return {
    src: `/assets/${ref}-${largest}.webp`,
    srcset: labels.map(l => `/assets/${ref}-${l}.webp ${entry.sizes[l][0]}w`).join(', '),
    w,
    h,
    kind: ref.startsWith('body/') ? 'body' : 'world',
  };
}

export function assetExists(ref) {
  return Boolean(MEDIA[ref]);
}
