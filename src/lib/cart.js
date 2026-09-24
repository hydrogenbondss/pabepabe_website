/**
 * Cart state. Lines are keyed by Shopify variant id and stored locally;
 * checkout hands the lines to Shopify (lib/checkout.js).
 *
 * Emits 'cart:change' on window whenever the cart changes (including from
 * another tab).
 */
import { getProduct } from './catalog.js';

const KEY = 'pabe:cart:v2';
const MAX_QTY = 10;

let storage = typeof localStorage !== 'undefined' ? localStorage : null;

/** Test hook. */
export function _setStorage(s) {
  storage = s;
}

function clampQty(n) {
  const q = Math.floor(Number(n));
  if (!Number.isFinite(q) || q < 1) return 1;
  return Math.min(q, MAX_QTY);
}

/** Drop lines whose product or variant no longer exists or can't be bought. */
function sanitise(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Map();
  for (const line of raw) {
    const product = line && getProduct(line.productId);
    const variant = product?.variants.find(v => String(v.id) === String(line.variantId));
    if (!variant || !variant.available) continue;
    const key = String(variant.id);
    const prev = seen.get(key);
    seen.set(key, { productId: product.id, variantId: variant.id, qty: clampQty((prev?.qty ?? 0) + clampQty(line.qty)) });
  }
  return [...seen.values()];
}

function read() {
  try {
    return sanitise(JSON.parse(storage?.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

function write(lines) {
  try {
    storage?.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* Private mode / quota: the cart still works for this page view. */
  }
  memory = lines;
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cart:change', { detail: lines }));
}

let memory = null;

export function getLines() {
  memory ??= read();
  return memory;
}

export function add(productId, variantId, qty = 1) {
  const product = getProduct(productId);
  const variant = product?.variants.find(v => String(v.id) === String(variantId));
  if (!variant?.available) return false;
  const lines = getLines().slice();
  const existing = lines.find(l => String(l.variantId) === String(variant.id));
  if (existing) existing.qty = clampQty(existing.qty + qty);
  else lines.push({ productId, variantId: variant.id, qty: clampQty(qty) });
  write(lines);
  return true;
}

export function setQty(variantId, qty) {
  const lines = getLines()
    .map(l => (String(l.variantId) === String(variantId) ? { ...l, qty: Math.min(Math.floor(qty), MAX_QTY) } : l))
    .filter(l => l.qty > 0);
  write(lines);
}

export function remove(variantId) {
  write(getLines().filter(l => String(l.variantId) !== String(variantId)));
}

export function clear() {
  write([]);
}

/** Lines joined with product + variant, for rendering. */
export function detailedLines() {
  return getLines().map(l => {
    const product = getProduct(l.productId);
    const variant = product.variants.find(v => String(v.id) === String(l.variantId));
    return { ...l, product, variant, lineCents: variant.priceCents * l.qty };
  });
}

export function count() {
  return getLines().reduce((n, l) => n + l.qty, 0);
}

export function subtotalCents() {
  return detailedLines().reduce((sum, l) => sum + l.lineCents, 0);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return;
    memory = read();
    window.dispatchEvent(new CustomEvent('cart:change', { detail: memory }));
  });
}
