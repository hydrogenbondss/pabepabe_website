import { test, expect } from '@playwright/test';

/* Regression: with the entrance photo slots empty, a normal home visit must land
   on the shop at the top of the viewport on first view, with no tall empty block
   above it and no later jump. Runs on desktop and on a 390x844 iPhone viewport. */
const VIEWPORTS = [{ name: 'desktop', width: 1440, height: 900 }, { name: 'iphone-390', width: 390, height: 844 }];
const CASES = [
  ...VIEWPORTS.map(vp => ({ vp, motion: 'no-preference', reason: 'bypass' })),
  ...VIEWPORTS.map(vp => ({ vp, motion: 'reduce', reason: 'reduced-motion' })),
];
for (const { vp, motion, reason } of CASES) {
  test(`photos missing: shop at top on first view, no blank block, no jump (${vp.name}, motion ${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/', { waitUntil: 'commit' });
    /* first view = as soon as the entrance has made its decision (module ran) */
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', reason, { timeout: 15000 });
    const sample = () => page.evaluate(() => ({
      y: Math.round(window.scrollY),
      shopTop: Math.round(document.getElementById('shop').getBoundingClientRect().top),
      headerTop: Math.round(document.querySelector('header')?.getBoundingClientRect().top ?? 0),
      docH: document.documentElement.scrollHeight,
      shopDocTop: Math.round(document.getElementById('shop').getBoundingClientRect().top + window.scrollY),
    }));
    const first = await sample();
    expect(first.shopDocTop, 'no tall block above the shop').toBeLessThan(vp.height / 2);
    expect(first.y).toBe(0);
    expect(first.shopTop).toBeLessThan(vp.height / 2);
    expect(first.headerTop).toBeGreaterThanOrEqual(0);
    expect(first.headerTop).toBeLessThan(vp.height / 4);
    // Past the 2.5 s preload timeout: nothing moved.
    await page.waitForTimeout(3000);
    const later = await sample();
    expect(later.y).toBe(first.y);
    expect(later.shopTop).toBe(first.shopTop);
    expect(later.shopDocTop).toBe(first.shopDocTop);
  });
}
