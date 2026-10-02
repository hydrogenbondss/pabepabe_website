import { test, expect } from '@playwright/test';
import { readDoorConfig } from './helpers/door-config.js';

const DOOR = readDoorConfig();

async function goToProgress(page, p) {
  await page.evaluate(v => window.__journey.jump(v), p);
  await page.waitForFunction(v => Math.abs(window.__journey.progress - v) < 0.002, p, { timeout: 15_000 });
}

test.describe('homepage journey', () => {
  test('first visit lands on the door, not the shop', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-act', 'door');
    await expect(page.locator('[data-door-master]')).toBeVisible();
    await expect(page.locator('[data-header]')).toHaveClass(/is-over/);
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBe(0);
  });

  test('scroll travels the locked beats in order', async ({ page }) => {
    await page.goto('/?journey=1');
    const order = ['door', 'flight', 'match', 'film', 'commerce'];
    const segs = await page.evaluate(() => window.__journey.segments);
    for (const name of ['flight', 'match', 'film', 'commerce']) {
      expect(segs[name][1]).toBeGreaterThan(segs[name][0]);
    }
    const acts = [];
    for (const name of order) {
      const [a, b] = segs[name];
      await goToProgress(page, (a + b) / 2);
      acts.push([name, await page.locator('[data-journey]').getAttribute('data-act')]);
    }
    expect(acts).toEqual(order.map(name => [name, name]));
  });

  test('each state after the door is visibly reachable', async ({ page }) => {
    await page.goto('/?journey=1');
    const segs = await page.evaluate(() => window.__journey.segments);
    const mid = async (name) => {
      const [a, b] = segs[name];
      await goToProgress(page, (a + b) / 2);
    };

    await expect(page.locator('[data-door]')).toBeVisible();
    await expect(page.locator('[data-door-hardware]')).toBeVisible();
    await expect(page.locator('[data-flight-object]')).toBeHidden();

    await mid('flight');
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-transition-state', 'flight');
    await expect(page.locator('[data-flight-cutout]')).toBeVisible();
    await expect(page.locator('[data-door]')).toBeHidden();
    await expect(page.locator('[data-film]')).toBeHidden();
    expect(await page.locator('.proxy').count()).toBeGreaterThan(0);
    for (const proxy of await page.locator('.proxy').all()) await expect(proxy).toBeHidden();

    await mid('match');
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-transition-state', 'match');
    await expect(page.locator('[data-film-first]')).toBeVisible();
    await expect(page.locator('[data-film]')).toHaveAttribute('data-layer', 'first');

    await mid('film');
    await expect(page.locator('[data-film]')).toBeVisible();
    await expect(page.locator('[data-film-note]')).toContainText(/not campaign footage/i);

    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-shop-open]')).toBeVisible();
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);

    await mid('film');
    await expect(page.locator('[data-film]')).toBeVisible();
    await mid('flight');
    await expect(page.locator('[data-flight-cutout]')).toBeVisible();
    await expect(page.locator('[data-door]')).toBeHidden();
    await goToProgress(page, segs.door[0] + (segs.door[1] - segs.door[0]) * 0.02);
    await expect(page.locator('[data-door]')).toBeVisible();
    await expect(page.locator('[data-door-hardware]')).toBeVisible();
  });

  test('pending film is labelled as not footage', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.film);
    await goToProgress(page, (a + b) / 2);
    await expect(page.locator('[data-film-note]')).toHaveText(/not campaign footage/i);
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
  });

  test('journey resolves into a usable shop', async ({ page }) => {
    await page.goto('/?journey=1');
    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);
    await expect(page.getByRole('heading', { name: /COLLECTION 10 — NOW SHOWING/i })).toBeInViewport();
    const link = page.getByRole('link', { name: 'Shop all objects' });
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/collection\.html/);
  });

  test('skip goes straight to the shop and is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Skip to the shop' }).click();
    await expect(page.getByRole('heading', { name: /COLLECTION 10 — NOW SHOWING/i })).toBeInViewport();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /COLLECTION 10 — NOW SHOWING/i })).toBeInViewport();
    await page.goto('/?journey=1');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('exit dock moves the last frame onto the shop dock and reverses', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.commerce);
    const at = async (tx) => {
      await goToProgress(page, a + (b - a) * tx);
      return page.evaluate(() => window.__journey.inspectExitDock());
    };
    const tol = (page.viewportSize()?.width ?? 1440) < 800 ? 4 : 3;

    const hold = await at(0.02);
    expect(hold.stageState).toBe('hold');
    expect(hold.dockReady).toBe(false);
    expect(hold.filmLayer).toBe('last');
    expect(hold.frame.width).toBeGreaterThan((hold.dock?.width ?? 0) + 8);
    expect(Number.isFinite(hold.frame.left)).toBe(true);

    const mid = await at(0.5);
    expect(mid.stageState).toBe('docking');
    expect(mid.delta && Number.isFinite(mid.delta.left)).toBe(true);
    expect(mid.frame.width).toBeLessThan(hold.frame.width - 8);
    expect(mid.frame.width).toBeGreaterThan(mid.dock.width + 8);

    const aligned = await at(0.9);
    expect(aligned.stageState).toBe('aligned');
    expect(aligned.dockReady).toBe(false);
    for (const key of ['left', 'top', 'width', 'height']) {
      expect(Math.abs(aligned.delta[key])).toBeLessThanOrEqual(tol);
    }

    const back = await at(0.5);
    expect(back.stageState).toBe('docking');
    expect(back.frame.width).toBeGreaterThan(aligned.frame.width + 8);

    const filmBeat = await page.evaluate(() => window.__journey.segments.film);
    await goToProgress(page, (filmBeat[0] + filmBeat[1]) / 2);
    const returned = await page.evaluate(() => window.__journey.inspectExitDock());
    expect(returned.stageState).toBe('film');
    expect(returned.exitProgress).toBe(0);
    await expect(page.locator('[data-film]')).toBeVisible();
  });

  test('exit handoff reveals the shop dock and the shop link is clickable', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.commerce);
    await goToProgress(page, a + (b - a) * 0.97);
    const hand = await page.evaluate(() => window.__journey.inspectExitDock());
    expect(hand.stageState).toBe('handoff');
    expect(hand.dockReady).toBe(true);
    await expect(page.locator('[data-film-frame]')).toHaveCSS('visibility', 'hidden');

    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    const link = page.getByRole('link', { name: 'Shop all objects' });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    const clickable = await link.evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return el === hit || el.contains(hit);
    });
    expect(clickable).toBe(true);
  });

  test('every product card carries hover stars', async ({ page }) => {
    await page.goto('/?journey=0');
    const notable = page.locator('[data-home-notable] .card');
    const fresh = page.locator('[data-home-new] .card');
    expect(await notable.count()).toBeGreaterThan(0);
    expect(await fresh.count()).toBeGreaterThan(0);
    expect(await notable.locator('[data-orbit]').count()).toBe(await notable.count());
    expect(await fresh.locator('[data-orbit]').count()).toBe(await fresh.count());
  });
});

test.describe('unified door', () => {
  test('hardware is the cutout, and the same door survives scroll and reverse', async ({ page }) => {
    await page.goto('/?journey=1');
    const door = () => page.evaluate(() => window.__journey.inspectDoor());
    const closed = await door();
    expect(closed.state).toBe('closed');
    expect(closed.hardware).toContain('knob-hardware-hires.png');
    expect(closed.master).toContain('door-master.webp');
    expect(closed.leaf).toContain('door-leaf.webp');
    expect(closed.hardwareBackground).toBe('none');
    await expect.poll(() => page.locator('[data-door-hardware]').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    const hardwareBox = await page.locator('[data-door-hardware]').evaluate((img) => ({
      w: img.naturalWidth,
      h: img.naturalHeight,
      attrW: Number(img.getAttribute('width')),
      attrH: Number(img.getAttribute('height')),
    }));
    expect(hardwareBox.attrW).toBe(hardwareBox.w);
    expect(hardwareBox.attrH).toBe(hardwareBox.h);
    if (DOOR.hardwareProvisional) {
      expect(hardwareBox.w).toBe(98);
      test.info().annotations.push({
        type: 'blocker',
        description: 'Hardware remains the provisional 98px source crop.',
      });
    } else {
      expect(hardwareBox.w).toBeGreaterThanOrEqual(2048);
    }
    await expect(page.locator('[data-enter]')).toBeVisible();

    const segs = await page.evaluate(() => window.__journey.segments.door);
    const at = async (u) => {
      await goToProgress(page, segs[0] + (segs[1] - segs[0]) * u);
      return door();
    };

    const opening = await at(0.28);
    expect(opening.state).toBe('opening');
    expect(opening.master).toBe(closed.master);
    expect(opening.leaf).toBe(closed.leaf);
    expect(opening.hardware).toBe(closed.hardware);
    expect(opening.leafTransform).toMatch(/rotateY\(-[1-9]/);
    expect(opening.hardwareTransform).toContain(opening.leafTransform.match(/rotateY\([^)]+\)/)[0]);

    const passage = await at(0.48);
    expect(passage.state).toBe('passage');
    expect(Number(passage.hardwareOpacity)).toBeLessThan(0.85);
    expect(passage.master).toBe(closed.master);
    await expect(page.locator('.seq').first()).toBeHidden();

    const back = await at(0.02);
    expect(back.state).toBe('closed');
    expect(back.master).toBe(closed.master);
    expect(back.leaf).toBe(closed.leaf);
    expect(back.leafTransform).toMatch(/rotateY\(-?0/);
    expect(back.hardware).toBe(closed.hardware);
  });

  test('keyboard Enter and Space turn the door control', async ({ page }) => {
    await page.goto('/?journey=1');
    const hit = page.locator('[data-enter]');
    await hit.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__journey.progress > 0.04);
    await page.evaluate(() => window.__journey.jump(0));
    await hit.focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.__journey.progress > 0.04);
  });

  test('the journey does not overflow sideways', async ({ page }) => {
    await page.goto('/?journey=1');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('renders a static journey with a user-started film', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/journey-static/);
    await expect(page.locator('[data-door-master]')).toBeVisible();
    await expect(page.getByText(/not campaign footage/i).first()).toBeVisible();
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
    await expect(page.getByRole('link', { name: 'Shop all objects' })).toBeAttached();
    const link = page.getByRole('link', { name: 'Shop all objects' });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    await expect(page.locator('[data-stage]')).toHaveCSS('position', 'relative');
  });
});
