import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { KNOB_CUT } from '../../src/experience/knob-cut-config.js';
import { slotsComplete, decideEntrance, pickFraming, preloadAll, preloadStatus, testSlots } from '../../src/experience/knob-cut.js';

const asset = src => ({ src, width: 2048, height: 2048 });
const full = { ...KNOB_CUT, slots: {
  door: { phone: asset('/d-p.webp'), desktop: asset('/d-d.webp'), alt: '' },
  bag: { phone: asset('/b-p.webp'), desktop: asset('/b-d.webp'), alt: '' },
} };

describe('knob cut config', () => {
  it('ships with empty slots until the matched photo pair is approved', () => {
    expect(slotsComplete(KNOB_CUT)).toBe(false);
    for (const k of ['door', 'bag']) for (const f of ['phone', 'desktop']) expect(KNOB_CUT.slots[k][f]).toBeNull();
  });
  it('keeps the visible sequence under 1.5s with door ~0.4s and bag ~0.6s', () => {
    const t = KNOB_CUT.timing;
    expect(t.doorHoldMs).toBe(400);
    expect(t.bagHoldMs).toBe(600);
    expect(t.doorHoldMs + t.bagHoldMs).toBeLessThan(1500);
    expect(t.maxTotalMs).toBeLessThanOrEqual(1500);
  });
  it('targets the verified Black + Canvas variant', () => {
    expect(KNOB_CUT.product).toMatchObject({ handle: 'knob-script-bag-long', variantId: 48863316902040, variantTitle: 'Black + Canvas' });
  });
  it('never points at the rejected/provisional knob images', () => {
    const src = readFileSync('src/experience/knob-cut-config.js', 'utf8') + readFileSync('src/experience/knob-cut.js', 'utf8');
    expect(src).not.toMatch(/knob-hardware-hires|generated-knob|rejected/i);
  });
});

describe('entrance decision', () => {
  it('bypasses to the shop when any slot is empty', () => {
    expect(decideEntrance({ cfg: KNOB_CUT })).toBe('shop');
    const partial = { ...full, slots: { ...full.slots, bag: { ...full.slots.bag, phone: null } } };
    expect(decideEntrance({ cfg: partial })).toBe('shop');
  });
  it('preloads when all slots are filled', () => expect(decideEntrance({ cfg: full })).toBe('preload'));
  it('reduced motion and returning visitors go to the shop', () => {
    expect(decideEntrance({ cfg: full, reducedMotion: true })).toBe('shop');
    expect(decideEntrance({ cfg: full, skipped: true })).toBe('shop');
    expect(decideEntrance({ cfg: KNOB_CUT, mode: 'test', reducedMotion: true })).toBe('shop');
  });
  it('test mode exercises the sequence; ?journey=1 keeps the legacy door', () => {
    expect(decideEntrance({ cfg: KNOB_CUT, mode: 'test' })).toBe('preload');
    expect(decideEntrance({ cfg: KNOB_CUT, legacy: true })).toBe('legacy');
  });
  it('picks phone framing at 390px and desktop at 1440px', () => {
    expect(pickFraming(KNOB_CUT, 390)).toBe('phone');
    expect(pickFraming(KNOB_CUT, 1440)).toBe('desktop');
  });
});

describe('preload', () => {
  it('resolves true only when every image loads', async () => {
    expect(await preloadAll(['a', 'b'], 100, () => Promise.resolve())).toBe(true);
    expect(await preloadAll(['a', 'b'], 100, u => (u === 'b' ? Promise.reject(new Error('x')) : Promise.resolve()))).toBe(false);
    expect(await preloadAll(['a', null], 100, () => Promise.resolve())).toBe(false);
    expect(await preloadAll([], 100, () => Promise.resolve())).toBe(false);
  });
  it('times out to false', async () => {
    expect(await preloadAll(['a'], 20, () => new Promise(() => {}))).toBe(false);
  });
  it('test slates are labelled SVG placeholders, not photographs', () => {
    const s = testSlots('test');
    expect(s.door.phone.src).toMatch(/^data:image\/svg\+xml/);
    expect(decodeURIComponent(s.bag.desktop.src)).toContain('not photography');
  });
});

describe('preloadStatus', () => {
  it('reports ready, failed and timeout, and settles only once', async () => {
    expect(await preloadStatus(['a', 'b'], 100, () => Promise.resolve())).toBe('ready');
    expect(await preloadStatus(['a'], 100, () => Promise.reject(new Error('x')))).toBe('failed');
    expect(await preloadStatus(['a', null], 100, () => Promise.resolve())).toBe('failed');
    let late;
    const slow = () => new Promise(r => { late = r; });
    expect(await preloadStatus(['a'], 20, slow)).toBe('timeout');
    late(); /* a load finishing after the deadline changes nothing */
  });
  it('test-net mode points at test-only network slates', () => {
    const s = testSlots('test-net');
    expect(s.door.phone.src).toBe('/__knobcut-test/door-phone.svg');
    expect(s.bag.desktop.src).toBe('/__knobcut-test/bag-desktop.svg');
    expect(decideEntrance({ cfg: KNOB_CUT, mode: 'test-net' })).toBe('preload');
  });
});
