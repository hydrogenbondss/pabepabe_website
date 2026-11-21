import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  PRODUCTS, getProduct, validateCatalog, parseVariantTitle, queryProducts, searchProducts,
  related, notableProducts, seriesWithProducts, productHref, catalogMeta, galleryForVariant,
  coloursFromFilename, futureShipWindow,
} from '../../src/lib/catalog.js';
import { MAX_NOTABLE } from '../../src/data/merchandising.js';

const PUBLIC = path.resolve(import.meta.dirname, '../../public');

describe('catalog integrity', () => {
  it('snapshot is priced in HKD (Shopify geo-prices by IP)', () => {
    expect(catalogMeta.currency).toBe('HKD');
    expect(getProduct('knob-bag-large').priceCents).toBeGreaterThan(100000);
  });

  it('has no validation errors', () => {
    expect(validateCatalog()).toEqual([]);
  });

  it('every product carries the required model fields', () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(20);
    for (const p of PRODUCTS) {
      expect(p.id).toMatch(/^[a-z0-9-]+$/);
      expect(p.name).toBeTruthy();
      expect(p.series?.id).toBeTruthy();
      expect(p.collection?.id).toBeTruthy();
      expect(p.priceCents).toBeGreaterThan(0);
      expect(p.description.length).toBeGreaterThan(40);
      expect(p.images.card.length).toBeGreaterThan(0);
      expect(p.images.gallery.length).toBeGreaterThan(0);
      expect(p.variants.length).toBeGreaterThan(0);
      expect(['available', 'partial', 'preorder', 'soldout']).toContain(p.availability.state);
      expect(p.href).toBe(productHref(p.id));
    }
  });

  it('every referenced image file exists on disk', () => {
    const missing = [];
    for (const p of PRODUCTS) {
      for (const img of [...p.images.card, ...p.images.gallery, ...p.variants.map(v => v.image).filter(Boolean)]) {
        for (const src of img.srcset.split(',').map(s => s.trim().split(' ')[0])) {
          if (!existsSync(path.join(PUBLIC, src))) missing.push(`${p.id}: ${src}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('every variant has a Shopify id usable for checkout', () => {
    for (const p of PRODUCTS) for (const v of p.variants) expect(Number.isInteger(v.id)).toBe(true);
  });

  it('keeps the star scarce', () => {
    const notable = notableProducts();
    expect(notable.length).toBeGreaterThan(0);
    expect(notable.length).toBeLessThanOrEqual(MAX_NOTABLE);
  });

  it('resolves the example routes from the brief', () => {
    for (const id of ['knob-bag-large', 'ocarina-bag', 'socket-boston-large']) {
      expect(getProduct(id)?.id).toBe(id);
    }
    expect(getProduct('not-a-bag')).toBeNull();
  });
});

describe('variant title normalisation', () => {
  it.each([
    ['BLACK ( PREORDER- Delivery after 28 Sept, 2026)', { name: 'Black', preorder: true, shipWindow: 'after 28 Sept 2026' }],
    ['Smog blue - PREORDER - delivery after 7th Aug 2026', { name: 'Smog Blue', preorder: true, shipWindow: 'after 7th Aug 2026' }],
    ['Black Leather (Preorder - delivery after 30 July)', { name: 'Black Leather', preorder: true, shipWindow: 'after 30 July' }],
    ['YELLOW', { name: 'Yellow', preorder: false, shipWindow: null }],
    ['Black + Ink Canvas', { name: 'Black + Ink Canvas', preorder: false, shipWindow: null }],
  ])('%s', (title, expected) => {
    expect(parseVariantTitle(title)).toEqual(expected);
  });

  it('keeps one Black option after the store closed the preorder twin', () => {
    const large = getProduct('knob-bag-large');
    const blacks = large.variants.filter(v => v.name === 'Black');
    expect(blacks).toHaveLength(1);
    expect(blacks[0].available).toBe(true);
    expect(blacks[0].preorder).toBe(false);
  });
});

describe('queries', () => {
  it('filters by series', () => {
    const list = queryProducts({ series: ['sound'] });
    expect(list.length).toBeGreaterThan(3);
    expect(list.every(p => p.series.id === 'sound')).toBe(true);
  });

  it('sorts by price', () => {
    const asc = queryProducts({ sort: 'price-asc' }).map(p => p.priceCents);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
  });

  it('hides sold out when asked', () => {
    expect(queryProducts({ available: true }).some(p => p.availability.state === 'soldout')).toBe(false);
  });

  it('searches names across the whole catalogue', () => {
    expect(searchProducts('knob')[0].name).toMatch(/KNOB/);
    expect(searchProducts('rainboot').some(p => p.id === 'single-rainboot')).toBe(true);
    expect(searchProducts('boot').some(p => p.id === 'ninja-rainboot-phone-bag')).toBe(true);
    expect(searchProducts('A large bag for unfinished things')).toEqual([]);
    expect(searchProducts('zzzz')).toEqual([]);
    expect(searchProducts('socket').some(p => p.id === 'on-off')).toBe(true);
    expect(searchProducts('socket').some(p => p.id === 'socket-bag')).toBe(true);
  });

  it('drops ship windows that have already passed', () => {
    const today = new Date(2026, 9, 3);
    expect(futureShipWindow('after 28 Sept 2026', today)).toBeNull();
    expect(futureShipWindow('after 7th Aug 2026', today)).toBeNull();
    expect(futureShipWindow('after 30 July', today)).toBeNull();
    expect(futureShipWindow('after 15 Dec 2026', today)).toBe('after 15 Dec 2026');
    expect(getProduct('knob-bag-large').variants.find(v => v.name === 'Black').shipWindow).toBeNull();
  });

  it('returns related products without the product itself', () => {
    for (const p of PRODUCTS) {
      const r = related(p);
      expect(r.length).toBeGreaterThan(0);
      expect(r).not.toContain(p);
    }
  });

  it('groups series with products', () => {
    expect(seriesWithProducts().every(s => s.products.length > 0)).toBe(true);
  });
});

describe('filename colours', () => {
  it('uses a filename only when it names one variant', () => {
    expect(coloursFromFilename('studio/black-front', ['Black', 'Aged Brown'])).toEqual(['Black']);
    expect(coloursFromFilename('black-canvas', ['Black', 'Black + Canvas'])).toEqual(['Black + Canvas']);
    expect(coloursFromFilename('black-brown', ['Black', 'Brown'])).toEqual([]);
    expect(coloursFromFilename('body/knob-bag-large-c', ['Black', 'Aged Brown', 'Suede Brown'])).toEqual([]);
  });
});

describe('colour galleries', () => {
  it('shows KNOB Bag Large black and brown as separate sets', () => {
    const p = getProduct('knob-bag-large');
    const shots = name => galleryForVariant(p, p.variants.find(v => v.name === name)).map(img => img.ref);
    const black = shots('Black');
    const brown = shots('Dark Chocolate');
    expect(black).toEqual(['0']);
    expect(brown).toEqual(['8']);
    expect(shots('Suede Brown')).toEqual(['10']);
    expect(shots('Black + Canvas')).toEqual(['9']);
    expect(black.some(ref => brown.includes(ref))).toBe(false);
  });

  it('does not mix another colour into any gallery', () => {
    for (const p of PRODUCTS) {
      for (const variant of p.variants) {
        const single = new Set(p.variants.map(v => v.name)).size < 2;
        for (const img of galleryForVariant(p, variant)) {
          const own = variant.image && img.src === variant.image.src;
          const ok = img.neutral || own || img.colors.includes(variant.name) || (single && !img.colors.length);
          expect(ok, `${p.id} / ${variant.name} / ${img.ref}`).toBe(true);
        }
      }
    }
  });

  it('leaves frames whose colour cannot be told out of every coloured gallery', () => {
    const omitted = [];
    for (const p of PRODUCTS) {
      if (new Set(p.variants.map(v => v.name)).size < 2) continue;
      for (const img of p.images.gallery) {
        if (!img.neutral && !img.colors.length) omitted.push(`${p.id} ${img.ref}`);
      }
    }
    for (const note of omitted) {
      const [id, ref] = note.split(' ');
      const p = getProduct(id);
      for (const variant of p.variants) {
        expect(galleryForVariant(p, variant).some(img => img.ref === ref), note).toBe(false);
      }
    }
    expect(omitted.length).toBeGreaterThan(0);
  });
});
