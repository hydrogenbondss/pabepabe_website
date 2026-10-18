import { test, expect } from '@playwright/test';

/* While the knob cut plays, nothing behind it (journey + shop) is reachable
   by keyboard or assistive tech. Runs in every browser project (chromium and
   the WebKit iPhone profile). */

async function freezeClock(page) {
  await page.clock.install({ time: new Date('2026-10-14T00:00:00+08:00') });
  await page.clock.pauseAt(new Date('2026-10-14T00:00:01+08:00'));
}

const focusInShop = page => page.evaluate(() => {
  const a = document.activeElement;
  return !!(a && a.closest('#main') && !a.closest('[data-match-cut]') && a.closest('#shop, [data-journey]'));
});

test('during the cut, Tab never focuses the shop; after the cut it does', async ({ page, browserName }) => {
  await freezeClock(page);
  await page.goto('/?knobcut=test');
  const cut = page.locator('[data-match-cut]');
  await expect(cut).toHaveAttribute('data-frame', 'door');

  const shop = page.locator('#shop');
  await expect(shop).toHaveAttribute('inert', '');
  await expect(shop).toHaveAttribute('aria-hidden', 'true');

  /* WebKit only tabs to links with the "Tab to links" option; Alt+Tab mirrors it. */
  const tabKey = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press(tabKey);
    expect(await focusInShop(page), `Tab #${i + 1} reached the shop during the cut`).toBe(false);
  }
  await expect(cut).toHaveAttribute('data-frame', 'door'); /* still mid-cut */

  await page.clock.runFor(2000);
  await expect(cut).toBeHidden();
  await expect(shop).not.toHaveAttribute('inert', '');
  await expect(shop).not.toHaveAttribute('aria-hidden', 'true');

  /* Focus lands on the shop, and shop links are reachable by Tab. */
  await expect(shop).toBeFocused();
  let reached = false;
  for (let i = 0; i < 25 && !reached; i++) {
    await page.keyboard.press(tabKey);
    reached = await page.evaluate(() => !!document.activeElement?.closest('#shop'));
  }
  expect(reached).toBe(true);
});

test('image-failure fallback unlocks the shop', async ({ page }) => {
  await page.goto('/?knobcut=test-fail');
  await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'load-failed', { timeout: 10_000 });
  await expect(page.locator('#shop')).not.toHaveAttribute('inert', '');
  await expect(page.locator('#shop')).not.toHaveAttribute('aria-hidden', 'true');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('never locks the shop', async ({ page }) => {
    await page.goto('/?knobcut=test');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'reduced-motion');
    await expect(page.locator('#shop')).not.toHaveAttribute('inert', '');
    await expect(page.locator('#shop')).not.toHaveAttribute('aria-hidden', 'true');
  });
});
