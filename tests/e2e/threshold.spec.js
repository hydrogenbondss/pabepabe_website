import { test, expect } from '@playwright/test';
import { ENTRANCE } from '../../src/data/threshold.js';

/* Entrance → four scenes → shop. src/experience/threshold.js */

const steps = page => page.evaluate(() => window.__threshold.steps.map(s => s.id));
const index = page => page.evaluate(() => window.__threshold.index);
const activeLayers = page => page.locator('[data-step-layer][data-active="true"]');

test.describe('gate — normal visit (no query)', () => {
  for (const url of ['/', '/?door=leaf&leafSrc=/pabepabe-favicon.png', '/?journey=1', '/#shop']) {
    test(`${url} lands on the real shop at the top, no door, no scene screens`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url);
      await expect(page.locator('[data-home-gravity] .card')).toHaveCount(3);
      await expect(page.locator('[data-threshold]')).toBeHidden();
      await expect(page.locator('[data-threshold]')).toHaveAttribute('data-gate', 'not-public');
      expect(await page.evaluate(() => window.__threshold.open)).toBe(false);
      await expect(page.locator('[data-step-layer], [data-entrance-fallback], [data-scene-fallback], .tf-leaf')).toHaveCount(0);
      expect(await page.locator('main').innerText()).not.toMatch(/campaign photograph in production|asset pending|skip to shop|after the gravity room|not on sale yet/i);
      if (!url.includes('#')) expect(await page.evaluate(() => window.scrollY)).toBe(0);
      /* shop heading is on the first screen, just under the fixed header */
      const head = await page.locator('#shop-title').boundingBox();
      expect(head.y).toBeGreaterThan(0);
      expect(head.y).toBeLessThan(page.viewportSize().height * 0.4);
      const firstCard = await page.locator('[data-home-gravity] .card').first().boundingBox();
      expect(firstCard.y).toBeLessThan(page.viewportSize().height);
      /* no blank band: the shop starts right under the header, and its heading
         sits within normal section padding of it (old bug: a 56 px clearance gap) */
      const gap = await page.evaluate(() => {
        const header = document.querySelector('[data-header]').getBoundingClientRect().bottom;
        return { shop: document.getElementById('shop').getBoundingClientRect().top - header, title: document.getElementById('shop-title').getBoundingClientRect().top - header };
      });
      expect(Math.abs(gap.shop)).toBeLessThanOrEqual(2);
      expect(gap.title).toBeLessThan(80);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toMatch(/none/);
      expect(errors).toEqual([]);
    });
  }

  test('?qa=1 opens the threshold above the shop', async ({ page }) => {
    await page.goto('/?qa=1');
    await expect(page.locator('[data-threshold]')).toBeVisible();
    expect(await page.evaluate(() => window.__threshold.reason)).toBe('qa');
    await expect(page.locator('[data-step-layer]').first()).toBeAttached();
    await expect(page.getByText('After the Gravity Room')).toHaveCount(1);
    await expect(page.locator('[data-threshold-only]')).not.toHaveAttribute('hidden', /.*/);
  });
});

test.describe('threshold — visitor preview (?qa=1&as=visitor: what visitors get once public)', () => {
  test('first screen: entrance, visible Skip to shop, no pending labels, no audio', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/?qa=1&as=visitor');
    await expect(page.locator('[data-threshold]')).toHaveAttribute('data-mode', 'sequence');
    expect(await steps(page)).toEqual(['entrance-fallback', 'fruit-weather-fallback', 'unfinished-post-fallback', 'script-garden-fallback', 'gravity-room-fallback']);
    const skip = page.getByRole('link', { name: 'Skip to shop' });
    await expect(skip).toBeVisible();
    const box = await skip.boundingBox();
    expect(box.y).toBeLessThan(page.viewportSize().height);
    await expect(page.getByText(/asset pending/i)).toHaveCount(0);
    await expect(page.locator('[data-slot-status="pending"], [data-slot-status="draft"]')).toHaveCount(0);
    await expect(page.locator('audio, video[autoplay]')).toHaveCount(0);
    await expect(activeLayers(page)).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('native scroll swaps one held frame at a time', async ({ page }) => {
    await page.goto('/?qa=1&as=visitor');
    const n = (await steps(page)).length;
    for (let i = 0; i < n; i++) {
      const y = await page.evaluate(i => window.__threshold.offsetOf(i), i);
      await page.evaluate(y => window.scrollTo(0, y), y);
      await expect.poll(() => index(page)).toBe(i);
      await expect(activeLayers(page)).toHaveCount(1);
      await expect(activeLayers(page)).toHaveAttribute('data-step-layer', String(i));
    }
  });

  test('Skip to shop lands on real product cards', async ({ page }) => {
    await page.goto('/?qa=1&as=visitor');
    await page.getByRole('link', { name: 'Skip to shop' }).click();
    await expect(page).toHaveURL(/#shop$/);
    await expect(page.locator('#shop')).toBeInViewport();
    const family = page.locator('[data-home-gravity] .card');
    await expect(family).toHaveCount(3);
    const ids = await family.evaluateAll(cards => cards.map(c => c.getAttribute('data-product')));
    expect(ids).toEqual(['knob-mini', 'knob-bag-small', 'knob-bag-large']);
  });

  test('scene products link to their real product pages', async ({ page }) => {
    await page.goto('/?qa=1&as=visitor');
    await page.evaluate(() => window.__threshold.goTo(1));
    const link = page.locator('[data-step-layer="1"] .tf-prod__link').first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/product.html?id=knob-script-large');
    await expect(page.locator('[data-step-layer="3"] .tf-prod--unreleased')).toHaveCount(2);
    await expect(page.locator('[data-step-layer="3"] .tf-prod--unreleased a')).toHaveCount(0);
  });

});

test.describe('threshold — keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'keyboard stepping is a desktop concern');

  test('arrow / PageDown / Space step once each, and never trap the page', async ({ page }) => {
    await page.goto('/?qa=1&as=visitor');
    await page.locator('body').click({ position: { x: 5, y: 300 } });
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => index(page)).toBe(1);
    await page.keyboard.press('PageDown');
    await expect.poll(() => index(page)).toBe(2);
    await page.keyboard.press('Space');
    await expect.poll(() => index(page)).toBe(3);
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => index(page)).toBe(2);
    for (let i = 0; i < 6; i++) await page.keyboard.press('PageDown');
    await expect.poll(() => page.evaluate(() => document.getElementById('shop').getBoundingClientRect().top)).toBeLessThan(page.viewportSize().height);
  });

  test('Skip to shop is reachable by Tab and works with Enter', async ({ page }) => {
    await page.goto('/?qa=1&as=visitor');
    const skip = page.getByRole('link', { name: 'Skip to shop' });
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      if (await skip.evaluate(n => n === document.activeElement)) break;
    }
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#shop')).toBeInViewport();
  });
});

test.describe('threshold — QA view', () => {
  test('?qa=1 opens on the leaf door (primary mode), straight into Fruit Weather A', async ({ page }) => {
    await page.goto('/?qa=1');
    const ids = await steps(page);
    expect(ids.slice(0, 5)).toEqual(['door-leaf-closed', 'door-leaf-cracked', 'door-leaf-half', 'door-leaf-open', 'fruit-weather-a']);
    await expect(page.locator('[data-step-layer="0"] [data-door-mode="leaf"]')).toHaveCount(1);
  });

  test('?qa=1&door=frames (reference) shows every slot labelled, with the KNOB as a separate layer on the right latch edge', async ({ page }) => {
    await page.goto('/?qa=1&door=frames');
    const ids = await steps(page);
    expect(ids.slice(0, 4)).toEqual(['door-01', 'door-01b', 'door-02', 'fruit-weather-a']);
    await expect(page.locator('[data-step-layer="0"]').getByText(/asset pending/i).first()).toBeVisible();
    const knob = page.locator('[data-step-layer="0"] [data-knob-overlay]');
    await expect(knob).toHaveCount(1);
    await expect(knob).toHaveAttribute('data-knob-provisional', 'true');
    const kb = await knob.boundingBox();
    const vw = page.viewportSize().width;
    expect(kb.x + kb.width / 2).toBeGreaterThan(vw / 2);
    await expect(page.locator('[data-step-layer="2"] [data-knob-overlay]')).toHaveCount(1);
  });

  test('?door=leaf: the leaf turns on a fixed hinge and carries the KNOB with it', async ({ page }) => {
    await page.goto('/?qa=1&door=leaf');
    expect((await steps(page)).slice(0, 4)).toEqual(['door-leaf-closed', 'door-leaf-cracked', 'door-leaf-half', 'door-leaf-open']);
    const hingeX = async i => {
      await page.evaluate(i => window.__threshold.goTo(i), i);
      const leaf = page.locator(`[data-step-layer="${i}"] [data-leaf]`);
      return leaf.evaluate(n => n.getBoundingClientRect().left);
    };
    const x0 = await hingeX(0);
    const x2 = await hingeX(2);
    expect(Math.abs(x2 - x0)).toBeLessThan(40);
    await expect(page.locator('[data-step-layer="2"] [data-leaf] [data-knob-overlay]')).toHaveCount(1);
    const w0 = await page.locator('[data-step-layer="0"] [data-leaf]').evaluate(n => n.getBoundingClientRect().width);
    const w3 = await page.locator('[data-step-layer="3"] [data-leaf]').evaluate(n => n.getBoundingClientRect().width);
    expect(w3).toBeLessThan(w0 * 0.6);
  });

  test('leaf v2: every step renders the edge face and keeps the knob within the leaf; street shows through the gap', async ({ page }) => {
    await page.goto('/?qa=1&door=leaf');
    let closedW = 0;
    const set0 = ENTRANCE.leaf[page.viewportSize().width <= 760 ? 'mobile' : 'desktop'];
    for (let i = 0; i < 4; i++) {
      await page.evaluate(i => window.__threshold.goTo(i), i);
      const layer = page.locator(`[data-step-layer="${i}"]`);
      const leaf = await layer.locator('[data-leaf]').evaluate(n => n.getBoundingClientRect().toJSON());
      const angle = set0.steps[i].angle * Math.PI / 180;
      const edge = layer.locator('[data-leaf-edge]');
      await expect(edge).toHaveCount(1);
      const eb = await edge.evaluate(n => n.getBoundingClientRect().toJSON());
      /* projective LAYOUT, both engines: the latch edge sits w·sin(a) further
         from the camera than the hinge, so its screen height is
         (P + recess) / (P + recess + w·sin a) of the hinge edge's (all in
         box widths). Predicted from config, ±0.03. */
      const set = set0;
      const rec = set.reveal.depth * set.rect.w;
      const predicted = (set.perspective + rec) / (set.perspective + rec + set.rect.w * Math.sin(angle));
      expect(Math.abs(eb.height / leaf.height - predicted)).toBeLessThan(0.03);
      expect(eb.right).toBeLessThanOrEqual(leaf.right + 12);
      expect(eb.left).toBeGreaterThanOrEqual(leaf.left - 2);
      const kb = await layer.locator('[data-leaf] [data-knob-overlay]').evaluate(n => n.getBoundingClientRect().toJSON());
      const kx = kb.left + kb.width / 2, ky = kb.top + kb.height / 2;
      expect(kx).toBeGreaterThan(leaf.left);
      /* The KNOB stands proud of the face by depth = 0.05 leaf widths
         (translateZ). Turned away by a, its centre shifts sideways by
         depth*sin(a) along the face normal, so near edge-on it can legitimately
         project past the door's silhouette (face + latch-edge face): at 78°,
         knob at 0.88w: 0.05*sin78 - 0.12*cos78 = +0.024w. Bound the overshoot by
         exactly that physical maximum (depth*sin a, +1 px for rounding); at 0°
         this is a 1 px bound. A wrong knob position fails this. */
      const sil = Math.max(leaf.right, eb.right);
      if (i === 0) closedW = leaf.width;
      expect(kx).toBeLessThanOrEqual(sil + 0.05 * closedW * Math.sin(angle) + 1);
      expect(ky).toBeGreaterThan(leaf.top);
      expect(ky).toBeLessThan(leaf.bottom);
      await expect(layer.locator('[data-leaf-shadow]')).toHaveCount(1);
      /* sharp contact line hugs the leaf's bottom edge */
      const cb = await layer.locator('[data-leaf] [data-leaf-contact]').evaluate(n => n.getBoundingClientRect().toJSON());
      expect(cb.width).toBeGreaterThan(leaf.width * 0.8);
      expect(Math.abs(cb.left - leaf.left)).toBeLessThan(8);
      /* The bottom edge rises toward the far (latch) corner as it recedes, so
         the strip's top follows the latch-edge face's bottom, not the leaf's
         (hinge-side) bottom. Measured identical in Chromium and WebKit. */
      expect(cb.top).toBeGreaterThan(eb.bottom - 4);
      expect(cb.bottom).toBeLessThan(leaf.bottom + 4);
      if (i >= 2) {
        /* a point just inside the doorway's latch-side jamb is street, not leaf */
        const door = await layer.locator('.tf-leaf-doorway').evaluate(n => n.getBoundingClientRect().toJSON());
        const hit = await page.evaluate(([x, y]) => {
          const el = document.elementFromPoint(x, y);
          return el ? Boolean(el.closest('[data-leaf]')) : null;
        }, [door.right - 6, door.top + door.height / 2]);
        expect(hit).toBe(false);
      }
    }
  });

  test('leaf v2: PAINTED perspective — the far edge of the half-open leaf is shorter than the hinge edge', async ({ page, browserName }) => {
    /* Known failure: Playwright's Linux WebKit (GTK/WPE, no GPU) paints 3D
       transforms with their affine part only, although its layout geometry
       is projective (see docs/THRESHOLD-RUNTIME.md, "WebKit"). Every CSS form
       tried paints flat there. Real iPhone Safari is still unverified. If this
       starts passing in WebKit, Playwright will flag it, so remove the mark. */
    test.fail(browserName === 'webkit', 'Linux Playwright WebKit paints 3D transforms affine-only');
    await page.goto('/?qa=1&door=leaf');
    await page.evaluate(() => window.__threshold.goTo(2));
    await page.waitForTimeout(250);
    const sel = '[data-step-layer="2"] [data-leaf]';
    await page.addStyleTag({ content: `${sel} > *:not(.tf-leaf__ph){visibility:hidden!important} ${sel} .tf-leaf__ph{background:#f0f!important;color:transparent!important;border:0!important}` });
    const box = await page.locator(sel).boundingBox();
    const buf = await page.screenshot({ clip: { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 }, scale: 'css' });
    const r = await page.evaluate(async b64 => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const col = x => { let k = 0; for (let y = 0; y < c.height; y++) { const j = (y * c.width + x) * 4; if (d[j] > 200 && d[j + 1] < 80 && d[j + 2] > 200) k++; } return k; };
      const xs = [...Array(c.width).keys()].filter(x => col(x) > 0);
      return { cols: xs.length, hinge: col(xs[1]), free: col(xs[xs.length - 2]) };
    }, buf.toString('base64'));
    test.info().annotations.push({ type: 'painted-taper', description: JSON.stringify(r) });
    expect(r.cols).toBeGreaterThan(10);
    /* measured: Chromium desktop 538/568 = 0.947; WebKit iPhone 413/413 = 1 */
    expect(r.free / r.hinge).toBeLessThan(0.97);
  });

  test('leaf v2: ?leafSrc= loads a test leaf in QA only', async ({ page }) => {
    await page.goto('/?qa=1&door=leaf&leafSrc=/pabepabe-favicon.png');
    await expect(page.locator('[data-step-layer="0"] .tf-leaf__img')).toHaveAttribute('src', '/pabepabe-favicon.png');
    await page.goto('/?qa=0&door=leaf&leafSrc=/pabepabe-favicon.png');
    await expect(page.locator('.tf-leaf__img')).toHaveCount(0);
  });
});

test.describe('threshold — reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('plain stacked stills, Skip to shop above them, no snap', async ({ page }) => {
    await page.goto('/?qa=1');
    await expect(page.locator('[data-threshold]')).toHaveAttribute('data-mode', 'still');
    const ids = await steps(page);
    expect(ids.slice(0, 2)).toEqual(['door-leaf-closed', 'door-leaf-open']);
    const layers = page.locator('[data-step-layer]');
    await expect(layers).toHaveCount(ids.length);
    await expect(page.locator('[data-step-layer][data-active="false"]')).toHaveCount(0);
    const skip = await page.getByRole('link', { name: 'Skip to shop' }).boundingBox();
    const first = await layers.first().boundingBox();
    expect(skip.y).toBeLessThan(first.y);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toMatch(/none/);
  });
});
