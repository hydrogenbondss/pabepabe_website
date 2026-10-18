import { test, expect } from '@playwright/test';
import { readDoorConfig } from './helpers/door-config.js';

const DOOR = readDoorConfig();

async function goToProgress(page, p) {
  await page.evaluate(v => window.__journey.jump(v), p);
  await page.waitForFunction(v => Math.abs(window.__journey.progress - v) < 0.002, p, { timeout: 15_000 });
}

test.describe('homepage journey', () => {
  /* The default entrance is now the knob match cut (tests/e2e/knob-cut.spec.js);
     ?journey=1 keeps the legacy door journey reachable for QA. */
  test('legacy door journey (?journey=1) lands on the door, not the shop', async ({ page }) => {
    await page.goto('/?journey=1');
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
    expect(await page.locator('.proxy, .seq, .hold-frame').count()).toBe(0);

    await mid('match');
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-transition-state', 'match');
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-film-last]')).toBeHidden();
    await expect(page.locator('[data-flight-object]')).toBeHidden();

    await mid('film');
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-film-note]')).toBeHidden();
    await expect(page.locator('[data-home-new] .card').first()).toBeVisible();

    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-shop-open]')).toBeVisible();
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);

    await mid('film');
    await expect(page.locator('[data-film]')).toBeHidden();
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
    await expect(page.locator('[data-film-note]')).toBeHidden();
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
  });

  test('journey resolves into a usable shop', async ({ page }) => {
    await page.goto('/?journey=1');
    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);
    const card = page.locator('[data-home-new] .card').first();
    await expect(card).toBeInViewport();
    await expect(card.locator('.card__title')).toBeVisible();
    await expect(card.locator('.card__price')).toBeVisible();
    await expect(page.locator('[data-dock-still]')).toHaveCount(0);
    await expect(page.getByText('COLLECTION 10')).toHaveCount(0);
    await card.locator('a').click();
    await expect(page).toHaveURL(/product\.html/);
  });

  test('skip goes straight to the shop and is remembered', async ({ page }) => {
    await page.goto('/?journey=1');
    await page.getByRole('link', { name: 'Skip to the shop' }).click();
    await expect(page.locator('[data-home-new] .card').first()).toBeInViewport();
    await page.goto('/');
    await expect(page.locator('[data-home-new] .card').first()).toBeInViewport();
    await page.goto('/?journey=1');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('commerce ends on the product grid without a sliced still', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.commerce);
    await goToProgress(page, a + (b - a) * 0.5);
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-dock-still]')).toHaveCount(0);
    await expect(page.getByText('COLLECTION 10')).toHaveCount(0);

    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    const card = page.locator('[data-home-new] .card').first();
    await expect(card).toBeInViewport();
    await expect(card.locator('.card__title')).toBeVisible();
    await expect(card.locator('.card__price')).toBeVisible();
    const clickable = await card.locator('a').evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(24, r.height / 2));
      return el === hit || el.contains(hit);
    });
    expect(clickable).toBe(true);

    const filmBeat = await page.evaluate(() => window.__journey.segments.film);
    await goToProgress(page, (filmBeat[0] + filmBeat[1]) / 2);
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-home-new] .card').first()).toBeVisible();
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
    expect(opening.hardwareTransform).not.toMatch(/rotate\(/);
    expect(opening.hardwareLeft).toBe(closed.hardwareLeft);
    expect(opening.hardwareTop).toBe(closed.hardwareTop);
    expect(Number.parseFloat(opening.hardwareWidth)).toBeLessThanOrEqual(98);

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

  test('normal visit presents the static door and a clear route to shop', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/reduce-motion/);
    await expect(page.locator('[data-journey]')).toBeVisible();
    await expect(page.locator('[data-door-master]')).toBeVisible();
    await expect(page.locator('[data-match-cut]')).toBeHidden();
    expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
    const skip = page.getByRole('link', { name: 'Skip to the shop' });
    await expect(skip).toBeVisible();
    await skip.click();
    await expect(page.locator('[data-home-new] .card').first()).toBeInViewport();
  });

  /* The reduced-motion version remains a static door with a usable direct-to-shop action. */
  test('renders a static journey with a user-started film (?journey=1)', async ({ page }) => {
    await page.goto('/?journey=1');
    await expect(page.locator('html')).toHaveClass(/journey-static/);
    await expect(page.locator('[data-door-master]')).toBeVisible();
    await expect(page.getByText(/not campaign footage/i)).toHaveCount(0);
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
    // The current entrance CTA is "Skip to the shop"; the older
    // "Shop all objects" wording is no longer part of the homepage.
    const link = page.getByRole('link', { name: 'Skip to the shop' });
    await expect(link).toHaveAttribute('href', '#shop');
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    await expect(page.locator('[data-stage]')).toHaveCSS('position', 'relative');
  });
});
