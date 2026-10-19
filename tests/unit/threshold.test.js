// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ENTRANCE, SCENES, SCENE_IDS, KNOB_OVERLAY, SAFE_AREA, SLOT_STATUS, THRESHOLD_PUBLIC } from '../../src/data/threshold.js';
import { buildSteps, resolveProduct, layerMarkup, knobTransform, knobMarkup, leafSteps, leafMarkup, leafFootprint, contactShadowPolygon, applyLeafOverrides, safeLocalPath, thresholdGate, doorReady, RETURN_WINDOW_MS } from '../../src/experience/threshold.js';
import { BREAKPOINTS } from '../../src/data/threshold.js';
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
    const rw = ENTRANCE.leaf.desktop.rect.w, recess = ENTRANCE.leaf.desktop.reveal.depth * rw;
    expect(leaf).toContain(`transform-origin:0% 50%;transform:translateZ(calc(var(--box-w) * ${(-recess).toFixed(5)})) rotateY(48.00deg)`);
    expect(leaf).toMatch(/data-leaf-edge style="left:100%;width:4\.400%;transform-origin:0% 50%;transform:rotateY\(90deg\)/);
    expect(leaf.indexOf('data-knob-overlay')).toBeGreaterThan(0);
    expect(half).toMatch(/PLACEHOLDER LEAF/);
  });
});

describe('leaf mode v2: thickness, light, contact shadow, proud knob, overrides', () => {
  const set = ENTRANCE.leaf.desktop;
  const aspect = BREAKPOINTS.desktop.aspect;

  it('every step has face, edge and shadow lighting; face darkens and edge lightens as it opens', () => {
    const st = set.steps;
    for (const s of st) {
      expect(s.face).toBeTruthy();
      expect(s.edge).toBeTruthy();
      expect(s.shadow).toBeTruthy();
    }
    const face = st.map(s => s.face.darken);
    expect([...face].sort((a, b) => a - b)).toEqual(face);
    const lift = st.map(s => s.edge.lighten - s.edge.darken);
    expect([...lift].sort((a, b) => a - b)).toEqual(lift);
    expect(set.edge.thickness).toBeCloseTo(0.044, 3);
  });

  it('projects the free corner: closed sits on the rect, opening toward the viewer moves it in and enlarges it', () => {
    const closed = leafFootprint(set.rect, 0, { perspective: set.perspective, aspect, hinge: 'left' });
    expect(closed.free.x).toBeCloseTo(set.rect.x + set.rect.w, 6);
    expect(closed.free.y).toBeCloseTo(set.rect.y + set.rect.h, 6);
    const half = leafFootprint(set.rect, -48, { perspective: set.perspective, aspect, hinge: 'left' });
    expect(half.scale).toBeGreaterThan(1);
    expect(half.free.x).toBeLessThan(closed.free.x);
    expect(half.free.y).toBeGreaterThan(closed.free.y);
    expect(contactShadowPolygon(set, set.steps[2], aspect).split(',')).toHaveLength(4);
  });

  it('swings away from the viewer: every step stays inside the doorway, recessed behind the reveal', () => {
    for (const bp of BPS) {
      const s = ENTRANCE.leaf[bp];
      const asp = BREAKPOINTS[bp].aspect;
      const r = s.rect;
      const opts = { perspective: s.perspective, aspect: asp, hinge: s.hinge, vanish: s.vanish, recess: s.reveal.depth * r.w };
      expect(s.steps.map(t => t.angle)).toEqual([0, 18, 48, 78]);
      for (const t of s.steps) {
        const fp = leafFootprint(r, t.angle, opts);
        expect(fp.scale).toBeLessThanOrEqual(1);
        expect(fp.free.x).toBeGreaterThanOrEqual(r.x - 1e-9);
        expect(fp.free.x).toBeLessThanOrEqual(r.x + r.w + 1e-9);
        expect(fp.free.y).toBeLessThanOrEqual(r.y + r.h + 1e-9);
        expect(fp.hinge.x).toBeGreaterThanOrEqual(r.x);
      }
    }
  });

  it('draws the doorway reveal in 3D and clips the stage to the doorway opening', () => {
    const m = leafMarkup({ leafStep: set.steps[3] }, 'desktop', true, set);
    const doc = new DOMParser().parseFromString(m, 'text/html');
    expect([...doc.querySelectorAll('[data-leaf-reveal]')].map(n => n.dataset.leafReveal)).toEqual(['jamb-l', 'jamb-r', 'head', 'sill']);
    const stage = doc.querySelector('[data-leaf-stage]').getAttribute('style');
    const R = ENTRANCE.leaf.desktop.rect, P = v => `${(v * 100).toFixed(3)}%`;
    expect(stage).toContain(`clip-path:inset(${P(R.y)} ${P(1 - R.x - R.w)} ${P(1 - R.y - R.h)} ${P(R.x)})`);
    /* vanishing point: doorway centre (now the frame centre) at KNOB height */
    const K = ENTRANCE.leaf.desktop.knob;
    expect(stage).toContain(`perspective-origin:50.000% ${P(R.y + R.h * K.y)}`);
    const none = leafMarkup({ leafStep: set.steps[3] }, 'desktop', true, { ...set, reveal: { ...set.reveal, depth: 0 } });
    expect(none).not.toMatch(/data-leaf-reveal/);
  });

  it('renders per-step face/edge light, a contact shadow, and a knob standing proud with a drop-shadow', () => {
    const step = { leafStep: set.steps[3] };
    const m = leafMarkup(step, 'desktop', false, set);
    expect(m).toMatch(/data-leaf-shadow[^>]*opacity:0\.240/);
    expect(m).toMatch(/rgba\(0,0,0,0\.520\) 0%, rgba\(0,0,0,0\.320\) 100%/);
    expect(m).toMatch(/tf-leaf__edge-light" style="opacity:0\.120"/);
    expect(m).toContain(`translateZ(calc(var(--box-w) * ${(ENTRANCE.leaf.desktop.knob.depth * ENTRANCE.leaf.desktop.rect.w).toFixed(5)}))`);
    expect(m).toMatch(/filter:drop-shadow\(1px 2px 2\.5px rgba\(0,0,0,0\.450\)\)/);
    expect(m.indexOf('data-knob-overlay')).toBeGreaterThan(m.indexOf('data-leaf '));
  });

  it('uses an edge texture when given, else the configured / sampled edge colour', () => {
    const plain = leafMarkup({ leafStep: set.steps[2] }, 'desktop', true, set);
    expect(plain).toMatch(/background:var\(--edge-color, #9E8F77\)/);
    const tex = leafMarkup({ leafStep: set.steps[2] }, 'desktop', true, { ...set, edge: { ...set.edge, src: '/e.webp' } });
    expect(tex).toMatch(/url\(&quot;\/e\.webp&quot;\)|url\("\/e\.webp"\)/);
    const withLeaf = leafMarkup({ leafStep: set.steps[2] }, 'desktop', true, { ...set, leaf: { src: '/l.png', status: 'local' } });
    expect(withLeaf).toMatch(/data-sample-edge/);
  });

  it('QA overrides: only same-origin paths, marked local, never visitor-visible', () => {
    expect(safeLocalPath('/_local/leaf.png')).toBe('/_local/leaf.png');
    for (const bad of ['//evil.com/x.png', 'https://x.com/a.png', 'javascript:alert(1)', '/a/../b.png', '/a b.png', null]) expect(safeLocalPath(bad)).toBeNull();
    const params = new URLSearchParams('leafSrc=/_local/leaf.png&bgSrc=//evil.com/x.png');
    const out = applyLeafOverrides(ENTRANCE.leaf, { params });
    expect(out.desktop.leaf).toMatchObject({ src: '/_local/leaf.png', status: 'local' });
    expect(out.mobile.leaf.src).toBe('/_local/leaf.png');
    expect(out.desktop.background.src).toBeNull();
    const local = applyLeafOverrides(ENTRANCE.leaf, { local: { desktop: { background: { src: '/_local/bg.png' }, leaf: { src: '/_local/l.png' } } } });
    expect(local.desktop.background.status).toBe('local');
    expect(local.desktop.rect).toEqual(ENTRANCE.leaf.desktop.rect);
    const visitor = buildSteps({ breakpoint: 'desktop', doorMode: 'leaf', entrance: { ...ENTRANCE, leaf: local } });
    expect(visitor[0].id).toBe('entrance-fallback');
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

  it('leaf is the primary door mode; frames are QA / reference only', () => {
    expect(ENTRANCE.mode).toBe('leaf');
    const ids = buildSteps({ breakpoint: 'desktop', qa: true }).map(s => s.id);
    expect(ids.slice(0, 4)).toEqual(['closed', 'cracked', 'half', 'open'].map(id => `door-leaf-${id}`));
    expect(ids[4]).toBe('fruit-weather-a');
  });

  it('QA sees every slot, door-02 directly followed by Fruit Weather A', () => {
    const ids = buildSteps({ doorMode: 'frames', breakpoint: 'desktop', qa: true }).map(s => s.id);
    expect(ids.slice(0, 4)).toEqual(['door-01', 'door-01b', 'door-02', 'fruit-weather-a']);
    expect(ids).toContain('gravity-room-b');
    const markup = buildSteps({ doorMode: 'frames', breakpoint: 'desktop', qa: true }).map(s => layerMarkup(s, 'desktop', true)).join('');
    expect(markup).toMatch(/Asset pending/);
  });

  it('only master slots reach visitors; drafts stay in QA', () => {
    const f = (id, status) => ({ id, label: id, needs: '', status, src: { desktop: `/x/${id}.webp`, mobile: null }, still: true });
    const entrance = { frames: { desktop: [f('door-01', 'master'), f('door-01b', 'draft'), f('door-02', 'master')], mobile: [] } };
    const scenes = [{ id: 's', number: '01', title: 'S', line: '', products: [], frames: [f('s-a', 'draft')] }];
    expect(buildSteps({ doorMode: 'frames', breakpoint: 'desktop', entrance, scenes }).map(s => s.id)).toEqual(['door-01', 'door-02', 's-fallback']);
    expect(buildSteps({ doorMode: 'frames', breakpoint: 'desktop', entrance, scenes, qa: true }).map(s => s.id)).toEqual(['door-01', 'door-01b', 'door-02', 's-a', 's-fallback']);
    expect(buildSteps({ doorMode: 'frames', breakpoint: 'mobile', entrance, scenes }).map(s => s.id)).toEqual(['entrance-fallback', 's-fallback']);
  });

  it('reduced motion: frame 01 and frame 02 as stills, one still per scene', () => {
    const ids = buildSteps({ doorMode: 'frames', breakpoint: 'desktop', qa: true, still: true }).map(s => s.id);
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

describe('gate: visitors land on the shop until it is switched on and the door is master', () => {
  const masterEntrance = {
    ...ENTRANCE,
    mode: 'frames',
    frames: Object.fromEntries(BPS.map(bp => [bp, ENTRANCE.frames[bp].map(f => ({ ...f, status: 'master', src: { [bp]: `/x/${f.id}.webp` } }))])),
  };

  it('ships switched off', () => {
    expect(THRESHOLD_PUBLIC).toBe(false);
    expect(thresholdGate({})).toEqual({ open: false, reason: 'not-public' });
  });

  it('?qa=1 always opens it', () => {
    expect(thresholdGate({ qa: true })).toEqual({ open: true, reason: 'qa' });
    expect(thresholdGate({ qa: true, publicFlag: false, hash: '#shop', seenAt: Date.now() }).open).toBe(true);
  });

  it('switching it on is not enough without master door art (today: no master door)', () => {
    expect(doorReady(ENTRANCE, 'frames')).toBe(false);
    expect(doorReady(ENTRANCE, 'leaf')).toBe(false);
    expect(thresholdGate({ publicFlag: true })).toEqual({ open: false, reason: 'door-not-master' });
  });

  it('opens for visitors only when public AND every door slot at both breakpoints is master', () => {
    expect(doorReady(masterEntrance, 'frames')).toBe(true);
    expect(thresholdGate({ publicFlag: true, entrance: masterEntrance })).toEqual({ open: true, reason: 'public' });
    const oneDraft = { ...masterEntrance, frames: { ...masterEntrance.frames, mobile: masterEntrance.frames.mobile.map((f, i) => (i ? f : { ...f, status: 'draft' })) } };
    expect(thresholdGate({ publicFlag: true, entrance: oneDraft }).reason).toBe('door-not-master');
    const leafOnly = { ...ENTRANCE, leaf: Object.fromEntries(BPS.map(bp => [bp, { ...ENTRANCE.leaf[bp], background: { src: '/b.webp', status: 'master' }, leaf: { src: '/l.webp', status: 'master' } }])) };
    expect(thresholdGate({ publicFlag: true, entrance: leafOnly, mode: 'leaf' }).open).toBe(true);
    expect(thresholdGate({ publicFlag: true, entrance: leafOnly, mode: 'frames' }).open).toBe(false);
  });

  it('even when open, deep links and returning visitors go straight to the shop', () => {
    const now = 1e12;
    expect(thresholdGate({ publicFlag: true, entrance: masterEntrance, hash: '#shop' }).reason).toBe('deep-link');
    expect(thresholdGate({ publicFlag: true, entrance: masterEntrance, seenAt: now - 1000, now }).reason).toBe('returning');
    expect(thresholdGate({ publicFlag: true, entrance: masterEntrance, seenAt: now - RETURN_WINDOW_MS - 1, now }).open).toBe(true);
  });

  it('homepage HTML: threshold hidden by default, no ?journey= leftovers', () => {
    const htmlSrc = readFileSync(path.join(root, 'src/index.html'), 'utf8');
    expect(htmlSrc).toMatch(/<section class="threshold"[^>]*\bhidden>/);
    expect(htmlSrc).not.toMatch(/journey/);
  });
});

describe('scene product cards: no stock claims from the dated snapshot', () => {
  it('resolveProduct carries price but no availability', () => {
    for (const scene of SCENES) for (const entry of scene.products) {
      if (!entry.handle) continue;
      const r = resolveProduct(entry);
      expect(r.available).toBeNull();
      expect(r.stockSource).toBe('none');
      expect(r.priceLabel).toMatch(/HK\$|\d/);
    }
  });

  it('scene markup never says sold out / in stock, even for a product the snapshot marks sold out', () => {
    for (const bp of BPS) for (const qa of [false, true]) {
      const markup = buildSteps({ breakpoint: bp, qa }).map(s => layerMarkup(s, bp, qa)).join('');
      expect(markup).not.toMatch(/sold out|in stock|available now|out of stock|low stock/i);
    }
  });
});

describe('leaf mode v3: sharp contact line on the leaf bottom edge', () => {
  it('every step renders one floor-plane contact strip inside the leaf, subtle and config-driven', () => {
    for (const bp of BPS) {
      const set = ENTRANCE.leaf[bp];
      expect(set.contact.depth).toBeGreaterThan(0);
      for (const step of leafSteps(set, { qa: true, still: false })) {
        const m = leafMarkup(step, bp, true, set);
        const doc = new DOMParser().parseFromString(m, 'text/html');
        const strips = doc.querySelectorAll('[data-leaf] [data-leaf-contact]');
        expect(strips.length).toBe(1);
        const a = step.leafStep.contact.opacity;
        expect(a).toBeGreaterThan(0.2);
        expect(a).toBeLessThanOrEqual(0.7);
        expect(strips[0].getAttribute('style')).toContain(`rgba(0, 0, 0,${a.toFixed(3)})`);
      }
    }
  });
  it('no contact config → no strip', () => {
    const set = { ...ENTRANCE.leaf.desktop, contact: null };
    const step = leafSteps(set, { qa: true, still: false })[0];
    expect(leafMarkup(step, 'desktop', true, set)).not.toContain('data-leaf-contact');
  });
});

describe('door composition (approved 19 Oct): ordinary 90×210 cm door, centred', () => {
  const cases = { desktop: 0.62, mobile: 0.6 };
  for (const [bp, hFrac] of Object.entries(cases)) {
    it(`${bp}: ${hFrac * 100}% of frame height, centred, width:height 90/210 in box pixels`, () => {
      const [aw, ah] = BREAKPOINTS[bp].aspect;
      const r = ENTRANCE.leaf[bp].rect;
      expect(r.h).toBeCloseTo(hFrac, 6);
      expect(r.x + r.w / 2).toBeCloseTo(0.5, 6);
      expect((r.w * aw) / (r.h * ah)).toBeCloseTo(90 / 210, 4);
      expect(r.y + r.h).toBeLessThan(0.95); // floor line inside the safe area
      expect(ENTRANCE.leaf[bp].vanish.x).toBeCloseTo(0.5, 6);
    });
  }
  it('never stretches the leaf image non-uniformly', () => {
    const css = readFileSync(path.resolve(__dirname, '../../src/styles/threshold.css'), 'utf8');
    const rule = css.match(/\.tf-leaf__img\s*\{[^}]*\}/)[0];
    expect(rule).toMatch(/object-fit:\s*contain/);
    expect(rule).not.toMatch(/object-fit:\s*fill/);
  });
});
