import { test, expect } from '@playwright/test';

async function goToProgress(page, p) {
  await page.evaluate(v => window.__journey.jump(v), p);
  await page.waitForFunction(v => Math.abs(window.__journey.progress - v) < 0.002, p, { timeout: 15_000 });
}

test.describe('homepage journey', () => {
  test('first visit lands on the door, not the shop', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-act', 'door');
    await expect(page.locator('[data-door-closed] img')).toBeVisible();
    await expect(page.locator('[data-header]')).toHaveClass(/is-over/);
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBe(0);
  });

  test('scroll travels door → world → film → shop in order', async ({ page }) => {
    await page.goto('/?journey=1');
    const segs = await page.evaluate(() => window.__journey.segments);
    const acts = [];
    for (const [name, [a, b]] of Object.entries(segs)) {
      if (b <= a) continue;
      await goToProgress(page, (a + b) / 2);
      acts.push([name, await page.locator('[data-journey]').getAttribute('data-act')]);
    }
    expect(acts).toEqual([['door', 'door'], ['world', 'world'], ['entry', 'entry'], ['film', 'film'], ['exit', 'exit']]);
  });

  test('film scrubs with scroll and rewinds', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.film);
    await goToProgress(page, a + (b - a) * 0.5);
    await page.waitForFunction(() => document.querySelector('[data-film-video]').readyState >= 2, null, { timeout: 15_000 });
    await page.waitForTimeout(400);
    const mid = await page.evaluate(() => document.querySelector('[data-film-video]').currentTime);
    await goToProgress(page, a + (b - a) * 0.2);
    await page.waitForTimeout(400);
    const earlier = await page.evaluate(() => document.querySelector('[data-film-video]').currentTime);
    expect(mid).toBeGreaterThan(8);
    expect(earlier).toBeLessThan(mid);
  });

  test('the camera travels on into the film’s first frame, with no overlay on the way', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.entry);
    await goToProgress(page, a + (b - a) * 0.5);
    await expect(page.locator('[data-film]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('.wplate')).toBeVisible();
    await goToProgress(page, b - 0.0005);
    const r = await page.locator('.wplate').boundingBox();
    const vp = page.viewportSize();
    expect(Math.abs(r.x)).toBeLessThan(vp.width * 0.01);
    expect(Math.abs(r.width - vp.width)).toBeLessThan(vp.width * 0.01);
    expect(Math.abs(r.height - vp.height)).toBeLessThan(vp.height * 0.01);
  });

  test('pending film is labelled as a development plate', async ({ page }) => {
    await page.goto('/?journey=1');
    await expect(page.locator('[data-film-note]')).toHaveText(/not footage/i);
  });

  test('journey resolves into a usable shop', async ({ page }) => {
    await page.goto('/?journey=1');
    await goToProgress(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);
    await expect(page.getByRole('heading', { name: /Household objects/ })).toBeInViewport();
    const link = page.getByRole('link', { name: 'Shop all objects' });
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/collection\.html/);
  });

  test('skip goes straight to the shop and is remembered', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Skip to the shop' }).click();
    await expect(page.getByRole('heading', { name: /Household objects/ })).toBeInViewport();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Household objects/ })).toBeInViewport();
    await page.goto('/?journey=1');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('notable products carry the star; others do not', async ({ page }) => {
    await page.goto('/?journey=0');
    const notable = page.locator('[data-home-notable] .card');
    expect(await notable.count()).toBeGreaterThan(0);
    await expect(notable.first().locator('[data-orbit]')).toHaveCount(1);
    const plain = await page.locator('[data-home-new] .card:not(:has([data-orbit]))').count();
    expect(plain).toBeGreaterThan(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('renders a static journey with a user-started film', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/journey-static/);
    await expect(page.locator('[data-door-closed] img')).toBeVisible();
    await expect(page.getByRole('button', { name: /Play/ })).toBeVisible();
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
    await expect(page.getByRole('link', { name: 'Shop all objects' })).toBeAttached();
  });
});
