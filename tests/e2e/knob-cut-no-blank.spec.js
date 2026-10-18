import { test, expect } from '@playwright/test';

/* The restored production experience starts with a visible centered door.
   Regression: normal desktop/phone visits must not hide the scroll journey,
   render a blank block, or jump the page away from the door. */
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone-390', width: 390, height: 844 },
];
const MOTIONS = ['no-preference', 'reduce'];

for (const vp of VIEWPORTS) {
  for (const motion of MOTIONS) {
    test(`first view is the centered door without a blank block (${vp.name}, motion ${motion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'commit' });
      const journey = page.locator('[data-journey]');
      const door = page.locator('[data-door]');
      await expect(journey).toHaveAttribute('data-act', 'door', { timeout: 15000 });
      await expect(journey).toBeVisible();
      await expect(door).toBeVisible();
      await expect(page.locator('[data-match-cut]')).toBeHidden();
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
      const doorRect = await door.evaluate(el => {
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
      });
      expect(doorRect.bottom).toBeGreaterThan(0);
      expect(doorRect.top).toBeLessThan(vp.height);
      expect(doorRect.left).toBeGreaterThanOrEqual(-1);
      expect(doorRect.right).toBeLessThanOrEqual(vp.width + 1);
      await expect(page.locator('[data-header]')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      if (motion === 'reduce') {
        await expect(page.locator('html')).toHaveClass(/reduce-motion/);
        await expect(page.getByRole('link', { name: 'Skip to the shop' })).toBeVisible();
      }
      /* No change in first-view position after the initial render settles. */
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
    });
  }
}
