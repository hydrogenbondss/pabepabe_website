import { describe, it, expect, beforeEach } from 'vitest';
import * as cart from '../../src/lib/cart.js';
import { checkoutUrl } from '../../src/lib/checkout.js';
import { PRODUCTS } from '../../src/lib/catalog.js';
import { formatPrice } from '../../src/lib/format.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: k => { delete data[k]; },
  };
}

const buyable = PRODUCTS.find(p => p.variants.filter(v => v.available).length >= 2);
const [v1, v2] = buyable.variants.filter(v => v.available);
const soldOut = PRODUCTS.flatMap(p => p.variants.map(v => ({ p, v }))).find(x => !x.v.available);

describe('cart', () => {
  beforeEach(() => {
    cart._setStorage(memoryStorage());
    cart.clear();
  });

  it('adds, merges and counts lines by variant', () => {
    cart.add(buyable.id, v1.id);
    cart.add(buyable.id, v1.id, 2);
    cart.add(buyable.id, v2.id);
    expect(cart.getLines()).toHaveLength(2);
    expect(cart.count()).toBe(4);
    expect(cart.subtotalCents()).toBe(v1.priceCents * 3 + v2.priceCents);
  });

  it('refuses sold-out variants', () => {
    expect(cart.add(soldOut.p.id, soldOut.v.id)).toBe(false);
    expect(cart.count()).toBe(0);
  });

  it('updates and removes quantities', () => {
    cart.add(buyable.id, v1.id, 2);
    cart.setQty(v1.id, 5);
    expect(cart.count()).toBe(5);
    cart.setQty(v1.id, 0);
    expect(cart.count()).toBe(0);
    cart.add(buyable.id, v2.id);
    cart.remove(v2.id);
    expect(cart.getLines()).toEqual([]);
  });

  it('caps quantities', () => {
    cart.add(buyable.id, v1.id, 50);
    expect(cart.count()).toBe(10);
  });
});

describe('checkout handoff', () => {
  it('builds a Shopify cart permalink', () => {
    const url = checkoutUrl([
      { variantId: 111, qty: 2 },
      { variantId: 222, qty: 1 },
    ], { store: 'https://pabepabeofficial.com' });
    expect(url).toBe('https://pabepabeofficial.com/cart/111:2,222:1?ref=pabepabe-site');
  });

  it('returns null for an empty cart', () => {
    expect(checkoutUrl([])).toBeNull();
  });
});

describe('formatting', () => {
  it('formats HKD', () => {
    expect(formatPrice(286000)).toBe('HK$2,860');
    expect(formatPrice(38000)).toBe('HK$380');
  });
});
