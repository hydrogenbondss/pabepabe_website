import { test, expect } from '@playwright/test';

async function goToProgress(page, p) {
  await page.evaluate(v => window.__journey.jump(v), p);
  await page.waitForFunction(v => Math.abs(window.__journey.progress - v) < 0.002, p, { timeout: 15_000 });
}

async function midpoint(page, beat) {
  const [a, b] = await page.evaluate(name => window.__journey.segments[name], beat);
  await goToProgress(page, (a + b) / 2);
}

function overlay(page, name) {
  return page.locator(`[data-story-overlay="${name}"]`);
}

test.describe('storytelling scenes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?journey=1');
    await page.waitForFunction(() => window.__journey && window.__storytelling);
  });

  test('flight shows the hall line and nothing else', async ({ page }) => {
    await midpoint(page, 'flight');
    await expect(overlay(page, 'hall')).toBeVisible();
    await expect(overlay(page, 'hall')).toContainText('IT KNOWS THE WAY.');
    await expect(overlay(page, 'film')).toBeHidden();
  });

  test('match shows no storytelling copy', async ({ page }) => {
    await midpoint(page, 'match');
    await page.waitForFunction(() => window.__storytelling.inspect().phase === 'match');
    const state = await page.evaluate(() => window.__storytelling.inspect());
    expect(state.phase).toBe('match');
    expect(state.activeOverlay).toBeNull();
    await expect(overlay(page, 'hall')).toBeHidden();
    await expect(overlay(page, 'film')).toBeHidden();
  });

  test('film shows the collection number only', async ({ page }) => {
    await midpoint(page, 'film');
    await expect(overlay(page, 'film')).toBeVisible();
    await expect(overlay(page, 'film')).toContainText('COLLECTION 10');
    await expect(overlay(page, 'film').locator('.story-overlay__title')).toHaveCount(0);
    await expect(overlay(page, 'hall')).toBeHidden();
  });

  test('progress 1 settles commerce and hides the overlays', async ({ page }) => {
    await goToProgress(page, 1);
    await page.waitForFunction(() => window.__storytelling.inspect().phase === 'commerce');
    const state = await page.evaluate(() => window.__storytelling.inspect());
    expect(state.phase).toBe('commerce');
    expect(state.activeOverlay).toBeNull();
    expect(state.progress).toBeGreaterThanOrEqual(0.999);
    await expect(overlay(page, 'hall')).toBeHidden();
    await expect(overlay(page, 'film')).toBeHidden();
    await expect(page.getByRole('heading', { name: /COLLECTION 10 — NOW SHOWING/i })).toBeVisible();
  });

  test('reduced motion keeps the hall line', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?journey=1');
    await page.waitForFunction(() => window.__storytelling);
    await page.evaluate(() => {
      const root = document.querySelector('[data-journey]');
      root.dataset.beat = 'flight';
      root.dataset.act = 'flight';
    });
    await expect(overlay(page, 'hall')).toBeVisible();
    await expect(overlay(page, 'hall').locator('.story-overlay__title')).toHaveText('IT KNOWS THE WAY.');
  });

  test('the controller does not change journey progress', async ({ page }) => {
    await midpoint(page, 'flight');
    const before = await page.evaluate(() => window.__journey.progress);
    const after = await page.evaluate(() => {
      window.__storytelling.sync();
      return window.__journey.progress;
    });
    expect(after).toBe(before);
  });
});
