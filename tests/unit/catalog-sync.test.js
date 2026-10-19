import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { snapshotProduct, toCents } from '../../scripts/sync-catalog.mjs';
import { normaliseVariants, catalogMeta, getProduct } from '../../src/lib/catalog.js';

const fixture = JSON.parse(readFileSync(path.resolve(import.meta.dirname, 'fixtures/shopify-knob-bag-small.json'), 'utf8'));
const images = [{ file: '0', shopifyId: 11, variantIds: [101], kind: 'object', w: 1200, h: 1200 }];

describe('catalog sync: Shopify products.json → snapshot (fixture)', () => {
  const snap = snapshotProduct(fixture, images);

  it('copies availability per variant exactly as Shopify reports it', () => {
    expect(snap.variants.map(v => [v.id, v.available])).toEqual([[101, true], [102, false], [103, false], [104, true]]);
  });

  it('keeps Shopify variant titles verbatim (preorder / delivery text included)', () => {
    expect(snap.variants[1].title).toBe('Black leather ( Delivery after 28 Sept, 2026)');
    expect(snap.variants[3].title).toBe('Gray - PREORDER - delivery after 15 Oct 2099');
  });

  it('prices in cents, featured image mapped, Shopify image id dropped', () => {
    expect(toCents('1880.00')).toBe(188000);
    expect(snap.variants[2].compareAtCents).toBe(208000);
    expect(snap.variants[0].image).toBe('0');
    expect(snap.variants[1].image).toBeNull();
    expect(snap.images[0]).not.toHaveProperty('shopifyId');
  });

  it('site model: sold out stays sold out; a preorder replaces its sold-out twin', () => {
    const vs = normaliseVariants(snap.variants);
    const by = id => vs.find(v => v.id === id);
    expect(by(101)).toMatchObject({ name: 'Black', available: true, preorder: false, hidden: false });
    expect(by(102)).toMatchObject({ available: false, preorder: false, hidden: false });
    expect(by(104)).toMatchObject({ name: 'Gray', available: true, preorder: true, shipWindow: 'after 15 Oct 2099' });
    expect(by(103).hidden).toBe(true);
  });
});

describe('catalog snapshot freshness and fidelity', () => {
  /* Root cause of the stale stock: catalog-sync.yml runs on `schedule`, and
     GitHub only runs scheduled workflows on the default branch (main, which is
     README-only), so the nightly sync never ran and the snapshot sat at 24 Sep.
     Fail loudly when it goes stale. Override with CATALOG_MAX_AGE_DAYS. */
  const maxDays = Number(process.env.CATALOG_MAX_AGE_DAYS || 7);
  it(`snapshot syncedAt is a real timestamp, not in the future, at most ${maxDays} days old`, () => {
    const t = Date.parse(catalogMeta.syncedAt);
    expect(Number.isFinite(t)).toBe(true);
    expect(t).toBeLessThanOrEqual(Date.now() + 60_000);
    const ageDays = (Date.now() - t) / 86_400_000;
    expect(ageDays, `catalog snapshot is ${ageDays.toFixed(1)} days old; run npm run sync:catalog`).toBeLessThanOrEqual(maxDays);
  });

  it('every product reaches the site model with the snapshot\'s availability, unchanged', () => {
    const raw = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../../src/data/catalog.snapshot.json'), 'utf8'));
    let checked = 0;
    for (const sp of raw.products) {
      const p = getProduct(sp.handle);
      if (!p) continue; // the overlay may hold a product back
      for (const v of p.variants) {
        const s = sp.variants.find(x => x.id === v.id);
        expect(s, `${sp.handle} variant ${v.id}`).toBeTruthy();
        expect(v.available, `${sp.handle} ${s.title}`).toBe(s.available);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
