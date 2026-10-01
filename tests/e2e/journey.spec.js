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

  test('scroll travels the locked beats in order', async ({ page }) => {
    await page.goto('/?journey=1');
    const order = ['door', 'object', 'line', 'scale', 'rupture', 'coexist', 'hold', 'exit'];
    const segs = await page.evaluate(() => window.__journey.segments);
    const acts = [];
    for (const name of order) {
      const [a, b] = segs[name];
      await goToProgress(page, (a + b) / 2);
      acts.push([name, await page.locator('[data-journey]').getAttribute('data-act')]);
    }
    expect(acts).toEqual(order.map(name => [name, name]));
  });

  test('the room follows the door, and croc is not first', async ({ page }) => {
    await page.goto('/?journey=1');
    const segs = await page.evaluate(() => window.__journey.segments);
    await goToProgress(page, segs.door[1] - 0.004);
    await expect(page.locator('.scene__sky')).toBeHidden();
    await expect(page.locator('.seq__room').first()).toBeVisible();
    await expect(page.locator('.scene [data-proxy="croc"]')).toBeHidden();
    await goToProgress(page, (segs.rupture[0] + segs.rupture[1]) / 2);
    await expect(page.locator('.scene [data-proxy="croc"]')).toBeVisible();
    await expect(page.locator('.scene [data-proxy="boston"]')).toBeHidden();
  });

  test('pending film is labelled as not footage', async ({ page }) => {
    await page.goto('/?journey=1');
    await expect(page.locator('.seq__note')).toHaveText(/not footage/i);
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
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

  test('exit dock moves the last frame onto the shop dock and reverses', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.exit);
    const at = async (tx) => {
      await goToProgress(page, a + (b - a) * tx);
      return page.evaluate(() => window.__journey.inspectExitDock());
    };
    const tol = (page.viewportSize()?.width ?? 1440) < 800 ? 4 : 3;

    const hold = await at(0.02);
    expect(hold.stageState).toBe('hold');
    expect(hold.dockReady).toBe(false);
    expect(hold.filmLayer).toBe('hold');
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

    const holdBeat = await page.evaluate(() => window.__journey.segments.hold);
    await goToProgress(page, (holdBeat[0] + holdBeat[1]) / 2);
    const returned = await page.evaluate(() => window.__journey.inspectExitDock());
    expect(returned.stageState).toBe('film');
    expect(returned.exitProgress).toBe(0);
    await expect(page.locator('.scene [data-proxy="boston"]')).toBeVisible();
  });

  test('exit handoff reveals the shop dock and the shop link is clickable', async ({ page }) => {
    await page.goto('/?journey=1');
    const [a, b] = await page.evaluate(() => window.__journey.segments.exit);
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
    await expect(page.getByText('development proxy').first()).toBeVisible();
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', true);
    await expect(page.getByRole('link', { name: 'Shop all objects' })).toBeAttached();
    const link = page.getByRole('link', { name: 'Shop all objects' });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    await expect(page.locator('[data-stage]')).toHaveCSS('position', 'relative');
  });
});
