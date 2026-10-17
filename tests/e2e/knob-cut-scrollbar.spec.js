import { test, expect } from '@playwright/test';

/* Native scrollbar drag during the knob-cut preload. Chromium only: headless
   Chromium hides scrollbars by default, so this file turns classic scrollbars
   back on. (WebKit and phones use overlay scrollbars that can't be dragged here.) */
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });
test.skip(({ browserName }) => browserName !== 'chromium', 'chromium-only spec');

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><rect width="100%" height="100%" fill="#222"/></svg>';

test('dragging the native scrollbar during preload cancels the cut for good', async ({ page }) => {
  await page.route('**/__knobcut-test/*.svg', async route => {
    await new Promise(r => setTimeout(r, 1500));
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }).catch(() => {});
  });
  await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'loading');
  const { sw, w } = await page.evaluate(() => ({ sw: innerWidth - document.documentElement.clientWidth, w: innerWidth }));
  expect(sw).toBeGreaterThan(0);
  const x = w - Math.ceil(sw / 2);
  await page.waitForTimeout(150);
  await page.mouse.move(x, 300);
  await page.mouse.down();
  await page.mouse.move(x, 120, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', /interacted|scrolled/);
  await page.waitForTimeout(2500);
  await expect(page.locator('[data-match-cut]')).toBeHidden();
  await expect(page.locator('main [inert]')).toHaveCount(0);
});
