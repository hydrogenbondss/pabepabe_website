// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ENTRANCE, SCENES, SCENE_IDS, KNOB_OVERLAY, SAFE_AREA, SLOT_STATUS } from '../../src/data/threshold.js';
import { buildSteps, resolveProduct, layerMarkup, knobTransform, knobMarkup, leafSteps, leafMarkup } from '../../src/experience/threshold.js';
import { stepIndexAt, trackHeight, keyDirection } from '../../src/experience/frame-sequence.js';
import { getProduct } from '../../src/lib/catalog.js';

const root = process.cwd();
const BPS = ['desktop', 'mobile'];

describe('locked journey: door → four scenes → shop', () => {
  it('has exactly the four roadmap scenes, in order', () => {
    expect(SCENE_IDS).toEqual(['fruit-weather', 'unfinished-post', 'script-garden', 'gravity-room']);
    expect(JSON.stringify(SCENES)).not.toMatch(/on-off/i);
  });

  it('assigns the locked product families', () => {
    const handles = id => SCENES.find(s => s.id === id).products.map(p => p.handle);
    expect(handles('fruit-weather')).toEqual(['knob-script-large']);
    expect(handles('unfinished-post')).toEqual(['knob-tote', 'knob-tote']);
    expect(SCENES.find(s => s.id === 'unfinished-post').products.map(p => p.variant)).toEqual(['Black', 'Olive Canvas']);
    expect(handles('script-garden')).toEqual([null, null, 'knob-script-bag-long']);
    expect(handles('gravity-room')).toEqual(['knob-mini', 'knob-bag-small', 'knob-bag-large']);
  });

  it('every released product and variant resolves to a real catalogue photo and link', () => {
    for (const scene of SCENES) {
      for (const entry of scene.products) {
        const r = resolveProduct(entry);
        if (entry.unreleased) {
          expect(r.href).toBeNull();
          expect(r.product).toBeNull();
          continue;
        }
        expect(getProduct(entry.handle), entry.handle).toBeTruthy();
        expect(r.variantName, `${entry.handle} / ${entry.variant}`).toBe(entry.variant);
        expect(r.href).toMatch(/^\/product\.html\?id=/);
        const file = path.join(root, 'public', r.image.src.replace('-1200', '-600'));
        expect(existsSync(file), file).toBe(true);
      }
    }
  });

  it('never ships unreleased PB14 reference photos into visitor markup', () => {
    for (const bp of BPS) {
      for (const qa of [false, true]) {
        const markup = buildSteps({ breakpoint: bp, qa }).map(s => layerMarkup(s, bp, qa)).join('');
        expect(markup).not.toMatch(/references\/pb14/);
      }
    }
  });
});

describe('door frames and KNOB overlay', () => {
  it('defaults to three frames per breakpoint: closed, half-open, open', () => {
    for (const bp of BPS) {
      const ids = ENTRANCE.frames[bp].map(f => f.id);
      expect(ids).toEqual(['door-01', 'door-01b', 'door-02']);
      expect(ENTRANCE.frames[bp].filter(f => f.still).map(f => f.id)).toEqual(['door-01', 'door-02']);
    }
  });

  it('places the KNOB on the right half, inside the safe area, as a separate overlay', () => {
    expect(existsSync(path.join(root, 'public', KNOB_OVERLAY.src))).toBe(true);
    expect(KNOB_OVERLAY.provenance).toMatch(/original KNOB-family hardware/);
    expect(KNOB_OVERLAY.provenance).toMatch(/Not verified identical to KNOB Script/);
    for (const bp of BPS) {
      const closed = ENTRANCE.frames[bp][0].knob;
      expect(closed.x).toBeGreaterThan(0.5);
      expect(closed.scaleX).toBe(1);
      for (const f of ENTRANCE.frames[bp]) {
        if (!f.knob) continue;
        expect(f.knob.x).toBeGreaterThan(SAFE_AREA[bp].x[0]);
        expect(f.knob.x).toBeLessThan(SAFE_AREA[bp].x[1]);
        expect(f.knob.y).toBeGreaterThan(0.4);
        expect(f.knob.y).toBeLessThan(0.65);
        expect(f.knob.provisional).toBe(true);
      }
    }
  });

  it('narrows the KNOB with scaleX / rotateY when configured', () => {
    expect(knobTransform({ x: 0.5, y: 0.5, size: 0.02 })).toBe('translate(-50%, -50%)');
    expect(knobTransform({ scaleX: 0.7, rotateY: -30 })).toBe('translate(-50%, -50%) perspective(600px) rotateY(-30.00deg) scaleX(0.7000)');
    expect(knobMarkup(null, 'desktop', false)).toBe('');
    expect(knobMarkup({ x: 0.6, y: 0.5, size: 0.02, scaleX: 1, rotateY: 0 }, 'desktop', false)).toContain('data-knob-overlay');
  });
});

describe('leaf mode: background + leaf turned on a fixed hinge', () => {
  it('steps closed → cracked → half → open, darker each time, knob inside the leaf', () => {
    for (const bp of BPS) {
      const set = ENTRANCE.leaf[bp];
      expect(set.steps.map(s => s.id)).toEqual(['closed', 'cracked', 'half', 'open']);
      const shades = set.steps.map(s => s.shade);
      expect([...shades].sort((a, b) => a - b)).toEqual(shades);
      expect(set.knob.x).toBeGreaterThan(0.5);
      expect(set.knob.x).toBeLessThan(1);
      expect(set.knob.y).toBeGreaterThan(0);
      expect(set.knob.y).toBeLessThan(1);
    }
  });

  it('visitors never get leaf steps until background and leaf are master', () => {
    expect(leafSteps(ENTRANCE.leaf.desktop, { qa: false })).toEqual([]);
    expect(buildSteps({ breakpoint: 'desktop', doorMode: 'leaf' })[0].id).toBe('entrance-fallback');
    const ready = { ...ENTRANCE.leaf.desktop, background: { src: '/b.webp', status: 'master' }, leaf: { src: '/l.webp', status: 'master' } };
    expect(leafSteps(ready, { qa: false }).map(s => s.id)).toEqual(['door-leaf-closed', 'door-leaf-cracked', 'door-leaf-half', 'door-leaf-open']);
    expect(leafSteps(ready, { qa: false, still: true }).map(s => s.id)).toEqual(['door-leaf-closed', 'door-leaf-open']);
  });

  it('QA leaf mode renders the knob as a child of the rotating leaf, hinge fixed', () => {
    const steps = buildSteps({ breakpoint: 'desktop', qa: true, doorMode: 'leaf' });
    expect(steps.slice(0, 5).map(s => s.id)).toEqual(['door-leaf-closed', 'door-leaf-cracked', 'door-leaf-half', 'door-leaf-open', 'fruit-weather-a']);
    const half = leafMarkup(steps[2], 'desktop', true);
    const leaf = half.slice(half.indexOf('data-leaf '));
    expect(leaf).toMatch(/transform-origin:0% 50%;transform:rotateY\(-48\.00deg\)/);
    expect(leaf.indexOf('data-knob-overlay')).toBeGreaterThan(0);
    expect(half).toMatch(/PLACEHOLDER LEAF/);
  });
});

describe('steps: what visitors and QA see', () => {
  it('visitors see honest fallbacks while no master exists: entrance + four scenes', () => {
    for (const bp of BPS) {
      const steps = buildSteps({ breakpoint: bp });
      expect(steps.map(s => s.id)).toEqual(['entrance-fallback', 'fruit-weather-fallback', 'unfinished-post-fallback', 'script-garden-fallback', 'gravity-room-fallback']);
      expect(steps.every(s => s.kind === 'fallback')).toBe(true);
    }
  });

  it('QA sees every slot, door-02 directly followed by Fruit Weather A', () => {
    const ids = buildSteps({ breakpoint: 'desktop', qa: true }).map(s => s.id);
    expect(ids.slice(0, 4)).toEqual(['door-01', 'door-01b', 'door-02', 'fruit-weather-a']);
    expect(ids).toContain('gravity-room-b');
    const markup = buildSteps({ breakpoint: 'desktop', qa: true }).map(s => layerMarkup(s, 'desktop', true)).join('');
    expect(markup).toMatch(/Asset pending/);
  });

  it('only master slots reach visitors; drafts stay in QA', () => {
    const f = (id, status) => ({ id, label: id, needs: '', status, src: { desktop: `/x/${id}.webp`, mobile: null }, still: true });
    const entrance = { frames: { desktop: [f('door-01', 'master'), f('door-01b', 'draft'), f('door-02', 'master')], mobile: [] } };
    const scenes = [{ id: 's', number: '01', title: 'S', line: '', products: [], frames: [f('s-a', 'draft')] }];
    expect(buildSteps({ breakpoint: 'desktop', entrance, scenes }).map(s => s.id)).toEqual(['door-01', 'door-02', 's-fallback']);
    expect(buildSteps({ breakpoint: 'desktop', entrance, scenes, qa: true }).map(s => s.id)).toEqual(['door-01', 'door-01b', 'door-02', 's-a', 's-fallback']);
    expect(buildSteps({ breakpoint: 'mobile', entrance, scenes }).map(s => s.id)).toEqual(['entrance-fallback', 's-fallback']);
  });

  it('reduced motion: frame 01 and frame 02 as stills, one still per scene', () => {
    const ids = buildSteps({ breakpoint: 'desktop', qa: true, still: true }).map(s => s.id);
    expect(ids).toEqual(['door-01', 'door-02', 'fruit-weather-a', 'unfinished-post-a', 'script-garden-a', 'gravity-room-a']);
  });

  it('slot statuses are only reference / draft / master (or pending null)', () => {
    const all = [...ENTRANCE.frames.desktop, ...ENTRANCE.frames.mobile, ...SCENES.flatMap(s => s.frames)];
    for (const s of all) expect(s.status === null || SLOT_STATUS.includes(s.status)).toBe(true);
  });
});

describe('frame-sequence maths', () => {
  it('rounds the scroll offset to a held frame and clamps', () => {
    expect(stepIndexAt(0, 900, 5)).toBe(0);
    expect(stepIndexAt(449, 900, 5)).toBe(0);
    expect(stepIndexAt(451, 900, 5)).toBe(1);
    expect(stepIndexAt(-300, 900, 5)).toBe(0);
    expect(stepIndexAt(99999, 900, 5)).toBe(4);
    expect(stepIndexAt(10, 900, 0)).toBe(-1);
    expect(trackHeight(5, 900)).toBe(4500);
  });

  it('maps keys to one step, leaves modified keys alone', () => {
    expect(keyDirection({ key: 'ArrowDown' })).toBe(1);
    expect(keyDirection({ key: 'PageDown' })).toBe(1);
    expect(keyDirection({ key: ' ' })).toBe(1);
    expect(keyDirection({ key: ' ', shiftKey: true })).toBe(-1);
    expect(keyDirection({ key: 'ArrowUp' })).toBe(-1);
    expect(keyDirection({ key: 'ArrowDown', metaKey: true })).toBe(0);
    expect(keyDirection({ key: 'Home' })).toBe(0);
  });
});

describe('superseded entrances are gone from the homepage', () => {
  const index = readFileSync(path.join(root, 'src/index.html'), 'utf8');
  it('has no flight, film-match or hard-cut entrance markup', () => {
    expect(index).not.toMatch(/data-flight|data-film|knob-cut|same-knob|data-hall/i);
    expect(index).toMatch(/data-threshold/);
    expect(index).toMatch(/href="#shop" data-skip/);
  });
});
