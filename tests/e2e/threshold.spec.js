import { test, expect } from '@playwright/test';

/* Entrance → four scenes → shop. src/experience/threshold.js */

const steps = page => page.evaluate(() => window.__threshold.steps.map(s => s.id));
const index = page => page.evaluate(() => window.__threshold.index);
const activeLayers = page => page.locator('[data-step-layer][data-active="true"]');

test.describe('threshold — visitor', () => {
  test('first screen: entrance, visible Skip to shop, no pending labels, no audio', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/?journey=1');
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
    await page.goto('/?journey=1');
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
    await page.goto('/?journey=1');
    await page.getByRole('link', { name: 'Skip to shop' }).click();
    await expect(page).toHaveURL(/#shop$/);
    await expect(page.locator('#shop')).toBeInViewport();
    const family = page.locator('[data-home-gravity] .card');
    await expect(family).toHaveCount(3);
    const ids = await family.evaluateAll(cards => cards.map(c => c.getAttribute('data-product')));
    expect(ids).toEqual(['knob-mini', 'knob-bag-small', 'knob-bag-large']);
  });

  test('scene products link to their real product pages', async ({ page }) => {
    await page.goto('/?journey=1');
    await page.evaluate(() => window.__threshold.goTo(1));
    const link = page.locator('[data-step-layer="1"] .tf-prod__link').first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/product.html?id=knob-script-large');
    await expect(page.locator('[data-step-layer="3"] .tf-prod--unreleased')).toHaveCount(2);
    await expect(page.locator('[data-step-layer="3"] .tf-prod--unreleased a')).toHaveCount(0);
  });

  test('?journey=0 starts in the shop', async ({ page }) => {
    await page.goto('/?journey=0');
    await expect(page.locator('#shop')).toBeInViewport();
  });
});

test.describe('threshold — keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'keyboard stepping is a desktop concern');

  test('arrow / PageDown / Space step once each, and never trap the page', async ({ page }) => {
    await page.goto('/?journey=1');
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
    await page.goto('/?journey=1');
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
  test('?qa=1 shows every slot labelled, with the KNOB as a separate layer on the right latch edge', async ({ page }) => {
    await page.goto('/?journey=1&qa=1');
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
    await page.goto('/?journey=1&qa=1&door=leaf');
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
});

test.describe('threshold — reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('plain stacked stills, Skip to shop above them, no snap', async ({ page }) => {
    await page.goto('/?journey=1&qa=1');
    await expect(page.locator('[data-threshold]')).toHaveAttribute('data-mode', 'still');
    const ids = await steps(page);
    expect(ids.slice(0, 2)).toEqual(['door-01', 'door-02']);
    const layers = page.locator('[data-step-layer]');
    await expect(layers).toHaveCount(ids.length);
    await expect(page.locator('[data-step-layer][data-active="false"]')).toHaveCount(0);
    const skip = await page.getByRole('link', { name: 'Skip to shop' }).boundingBox();
    const first = await layers.first().boundingBox();
    expect(skip.y).toBeLessThan(first.y);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toMatch(/none/);
  });
});
