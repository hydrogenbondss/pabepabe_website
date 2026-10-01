/**
 * The product model. Merges Shopify commerce facts (catalog.snapshot.json)
 * with the editorial layer (data/products.js) into one immutable catalog.
 */
import SNAPSHOT from '../data/catalog.snapshot.json';
import { PRODUCTS as OVERLAY } from '../data/products.js';
import { SERIES, SERIES_BY_ID } from '../data/series.js';
import { COLLECTIONS, COLLECTION_BY_ID } from '../data/collections.js';
import { NOTABLE_IDS, MAX_NOTABLE } from '../data/merchandising.js';
import { productImage, assetImage } from './media.js';
import { formatPrice } from './format.js';

const NEW_WINDOW_DAYS = 200;

/* ---------- variant normalisation ---------- */

const PREORDER_RE = /pre-?order|delivery after/i;
const OPTION_NAMES = { color: 'Colour', colour: 'Colour', '顏色': 'Colour', hardware: 'Hardware' };

function titleCase(s) {
  return s.replace(/[A-Za-z][A-Za-z']*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

/**
 * 'BLACK ( PREORDER- Delivery after 28 Sept, 2026)' → { name: 'Black', preorder: true, shipWindow: 'after 28 Sept 2026' }
 * 'Smog blue - PREORDER - delivery after 7th Aug 2026' → { name: 'Smog Blue', ... }
 */
export function parseVariantTitle(title) {
  const preorder = PREORDER_RE.test(title);
  const when = title.match(/delivery\s+after\s+([^)]+?)\s*(?:\)|$)/i)?.[1];
  const name = titleCase(
    title
      .replace(/\(.*?\)/g, '')
      .replace(/-\s*pre-?order.*$/i, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  return {
    name,
    preorder,
    shipWindow: when ? `after ${when.replace(/,/g, '').trim()}` : null,
  };
}

function normaliseVariants(raw) {
  const variants = raw.map(v => {
    const parsed = parseVariantTitle(v.title);
    const options = v.options.length > 1 ? v.options.map(o => titleCase(o)) : [parsed.name];
    return {
      id: v.id,
      name: v.options.length > 1 ? options.join(' / ') : parsed.name,
      options,
      priceCents: v.priceCents,
      available: v.available,
      preorder: parsed.preorder && v.available,
      shipWindow: parsed.shipWindow,
      image: v.image,
      hidden: false,
    };
  });
  /* A preorder variant replaces its sold-out twin ('Black' sold out +
     'Black — preorder'): show one entry, not two. */
  for (const v of variants) {
    if (v.available) continue;
    if (variants.some(o => o !== v && o.preorder && o.name === v.name)) v.hidden = true;
  }
  return variants;
}

/* ---------- product assembly ---------- */

function resolveImage(handle, snapImages, ref) {
  if (ref.includes('/')) return assetImage(ref);
  const img = snapImages.find(i => i.file === ref);
  return img ? productImage(handle, img) : null;
}

function availabilityOf(visible) {
  const buyable = visible.filter(v => v.available);
  const inStock = buyable.filter(v => !v.preorder);
  if (!buyable.length) return { state: 'soldout', label: 'Sold out' };
  if (!inStock.length) return { state: 'preorder', label: 'Preorder' };
  if (inStock.length === visible.length) return { state: 'available', label: 'Available' };
  return {
    state: 'partial',
    label: `${inStock.length} of ${visible.length} available`,
  };
}

function buildProduct(overlay, snap, syncedAt) {
  const variants = normaliseVariants(snap.variants);
  const visible = variants.filter(v => !v.hidden);
  const prices = visible.map(v => v.priceCents);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const images = {
    card: overlay.images.card.map(ref => resolveImage(snap.handle, snap.images, ref)).filter(Boolean),
    gallery: overlay.images.gallery.map(ref => resolveImage(snap.handle, snap.images, ref)).filter(Boolean),
  };
  const ageDays = (Date.parse(syncedAt) - Date.parse(snap.createdAt)) / 864e5;
  const optionNames = snap.options.map(o => OPTION_NAMES[o.toLowerCase()] ?? titleCase(o));

  return Object.freeze({
    id: overlay.id,
    handle: snap.handle,
    shopifyId: snap.shopifyId,
    name: overlay.name,
    series: SERIES_BY_ID[overlay.series],
    collection: COLLECTION_BY_ID[overlay.collection],
    line: overlay.line,
    cardLine: overlay.cardLine ?? null,
    description: overlay.description,
    details: overlay.details ?? {},
    leadTime: overlay.leadTime ?? null,
    optionNames,
    variants: visible.map(v => ({
      ...v,
      image: v.image ? resolveImage(snap.handle, snap.images, v.image) : null,
    })),
    priceCents: minPrice,
    priceLabel: minPrice === maxPrice ? formatPrice(minPrice) : `From ${formatPrice(minPrice)}`,
    availability: availabilityOf(visible),
    images,
    relatedIds: overlay.related ?? [],
    notable: NOTABLE_IDS.has(overlay.id),
    isNew: ageDays <= NEW_WINDOW_DAYS,
    createdAt: snap.createdAt,
    href: productHref(overlay.id),
  });
}

export function productHref(id) {
  return `/product.html?id=${encodeURIComponent(id)}`;
}

/* ---------- catalog ---------- */

const snapByHandle = new Map(SNAPSHOT.products.map(p => [p.handle, p]));

export const PRODUCTS = Object.freeze(
  OVERLAY.filter(o => snapByHandle.has(o.id)).map(o => buildProduct(o, snapByHandle.get(o.id), SNAPSHOT.syncedAt)),
);

const byId = new Map(PRODUCTS.map(p => [p.id, p]));

export const catalogMeta = { source: SNAPSHOT.source, syncedAt: SNAPSHOT.syncedAt, currency: SNAPSHOT.currency };

export function getProduct(id) {
  return byId.get(id) ?? null;
}

export function getVariant(productId, variantId) {
  return getProduct(productId)?.variants.find(v => String(v.id) === String(variantId)) ?? null;
}

export function related(product, limit = 3) {
  const picked = product.relatedIds.map(getProduct).filter(Boolean);
  for (const p of PRODUCTS) {
    if (picked.length >= limit) break;
    if (p !== product && p.series === product.series && !picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, limit);
}

export function seriesWithProducts() {
  return SERIES.map(s => ({ ...s, products: PRODUCTS.filter(p => p.series.id === s.id) }))
    .filter(s => s.products.length);
}

export function collectionsWithProducts() {
  return COLLECTIONS.map(c => ({ ...c, products: PRODUCTS.filter(p => p.collection.id === c.id) }))
    .filter(c => c.products.length);
}

export function notableProducts() {
  return PRODUCTS.filter(p => p.notable);
}

/* ---------- query: filter, sort, search ---------- */

export const SORTS = {
  featured: { label: 'Featured', fn: (a, b) => Number(b.notable) - Number(a.notable) || orderOf(a) - orderOf(b) },
  newest: { label: 'Newest', fn: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.priceCents - b.priceCents },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.priceCents - a.priceCents },
  az: { label: 'A–Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

function orderOf(p) {
  return PRODUCTS.indexOf(p);
}

export const PRICE_BANDS = [
  { id: 'under-1000', label: 'Under HK$1,000', test: c => c < 100000 },
  { id: '1000-2500', label: 'HK$1,000–2,500', test: c => c >= 100000 && c <= 250000 },
  { id: 'over-2500', label: 'Over HK$2,500', test: c => c > 250000 },
];

/**
 * @param {{series?: string[], collection?: string, price?: string[], available?: boolean, sort?: string}} q
 */
export function queryProducts(q = {}) {
  let list = PRODUCTS.slice();
  if (q.series?.length) list = list.filter(p => q.series.includes(p.series.id));
  if (q.collection) list = list.filter(p => p.collection.id === q.collection);
  if (q.price?.length) {
    const bands = PRICE_BANDS.filter(b => q.price.includes(b.id));
    list = list.filter(p => bands.some(b => b.test(p.priceCents)));
  }
  if (q.available) list = list.filter(p => p.availability.state !== 'soldout');
  const sort = SORTS[q.sort] ?? SORTS.featured;
  return list.sort(sort.fn);
}

function normalise(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[^\w\s]/g, ' ');
}

const SYNONYMS = { boot: 'rainboot', door: 'knob', plug: 'socket', switch: 'on-off', music: 'sound', instrument: 'sound' };

export function searchProducts(query) {
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = PRODUCTS.map(p => {
    const collectionName = p.collection.named === false ? '' : p.collection.title;
    const hay = normalise([p.name, p.series.name, collectionName, p.line, p.variants.map(v => v.name).join(' ')].join(' '));
    let score = 0;
    for (const t of terms) {
      const alt = SYNONYMS[t];
      if (normalise(p.name).includes(t)) score += 3;
      else if (hay.includes(t) || (alt && hay.includes(alt))) score += 1;
      else return { p, score: 0 };
    }
    return { p, score };
  });
  return scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score).map(s => s.p);
}

/* ---------- validation (run by tests and at build) ---------- */

export function validateCatalog() {
  const errors = [];
  const overlayIds = new Set(OVERLAY.map(o => o.id));
  for (const handle of snapByHandle.keys()) {
    if (!overlayIds.has(handle)) errors.push(`Shopify product "${handle}" has no editorial entry in data/products.js`);
  }
  for (const o of OVERLAY) {
    const snap = snapByHandle.get(o.id);
    if (!snap) { errors.push(`"${o.id}" is not in the Shopify snapshot`); continue; }
    for (const field of ['name', 'series', 'collection', 'line', 'description']) {
      if (!o[field]) errors.push(`"${o.id}" is missing ${field}`);
    }
    if (!SERIES_BY_ID[o.series]) errors.push(`"${o.id}" has unknown series "${o.series}"`);
    if (!COLLECTION_BY_ID[o.collection]) errors.push(`"${o.id}" has unknown collection "${o.collection}"`);
    for (const ref of [...o.images.card, ...o.images.gallery]) {
      if (!resolveImage(o.id, snap.images, ref)) errors.push(`"${o.id}" references missing image "${ref}"`);
    }
    if (o.images.card.length < 1) errors.push(`"${o.id}" has no card image`);
    for (const r of o.related ?? []) {
      if (r === o.id) errors.push(`"${o.id}" lists itself as related`);
      else if (!overlayIds.has(r)) errors.push(`"${o.id}" lists unknown related product "${r}"`);
    }
  }
  if (NOTABLE_IDS.size > MAX_NOTABLE) errors.push(`${NOTABLE_IDS.size} notable products — the star only means something if it is scarce (max ${MAX_NOTABLE})`);
  for (const id of NOTABLE_IDS) if (!byId.has(id)) errors.push(`Notable product "${id}" does not exist`);
  return errors;
}
