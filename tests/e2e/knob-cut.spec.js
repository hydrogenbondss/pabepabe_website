import { test, expect } from '@playwright/test';

/* "The Same Knob, Two Jobs" entrance. Chromium only (desktop project);
   phone cases set a 390x844 touch viewport explicitly. */
const SHOTS = 'docs/pr-screenshots';
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const shot = (page, name) => (process.env.PR_SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

test.skip(({ browserName }) => browserName !== 'chromium', 'chromium-only spec');

/* Timers only advance via clock.runFor, so frames can be inspected on a slow box. */
async function freezeClock(page) {
  await page.clock.install({ time: new Date('2026-10-14T00:00:00+08:00') });
  await page.clock.pauseAt(new Date('2026-10-14T00:00:01+08:00'));
}

async function expectShop(page) {
  await expect(page.locator('[data-match-cut]')).toBeHidden();
  await expect(page.locator('[data-home-new] .card').first()).toBeInViewport();
  await expect(page.locator('[data-header]')).toBeVisible();
}
async function noBannedEntranceCopy(page) {
  await expect(page.getByText(/turn the knob\./i)).toHaveCount(0);
  await expect(page.getByText(/scroll to enter/i)).toHaveCount(0);
}

test.describe('production: photo pair missing', () => {
  test('desktop bypasses straight to the shop', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'bypass');
    await expectShop(page);
    await noBannedEntranceCopy(page);
    await shot(page, 'desktop-1440-production-bypass');
  });

  test.describe('phone', () => {
    test.use(PHONE);
    test('390x844 bypasses to the shop with the 52px header bar and no overflow', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'bypass');
      await expectShop(page);
      /* 52px bar (+1px rule, unchanged from the base branch) */
      const h = await page.locator('[data-header] .header__bar').evaluate(e => e.getBoundingClientRect().height);
      expect(Math.round(h)).toBe(52);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      await shot(page, 'phone-390-production-bypass');
    });
  });
});

test.describe('test mode: placeholder slates', () => {
  test('desktop: door still, one hard cut to bag, then the shop', async ({ page }) => {
    await freezeClock(page);
    await page.goto('/?knobcut=test');
    const cut = page.locator('[data-match-cut]');
    await expect(cut).toHaveAttribute('data-frame', 'door');
    await expect(page.locator('.knob-cut__test-label')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to the shop' })).toBeVisible();
    await noBannedEntranceCopy(page);
    /* hard cut: no transition/animation on frames */
    const tr = await page.locator('[data-cut-slot="bag"]').evaluate(e => getComputedStyle(e).transitionDuration + '|' + getComputedStyle(e).animationName);
    expect(tr).toBe('0s|none');
    await shot(page, 'desktop-1440-test-door');
    await page.clock.runFor(400);
    await expect(cut).toHaveAttribute('data-frame', 'bag');
    await shot(page, 'desktop-1440-test-bag');
    await page.clock.runFor(600);
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'complete');
    await expectShop(page);
    await shot(page, 'desktop-1440-test-after-cut-shop');
  });

  test('real-time sequence stays under 1.5s', async ({ page }) => {
    await page.goto('/?knobcut=test');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'done', { timeout: 5000 });
    const ms = Number(await page.locator('[data-match-cut]').getAttribute('data-elapsed-ms'));
    expect(ms).toBeGreaterThanOrEqual(950);
    expect(ms).toBeLessThan(1500);
    await expectShop(page);
  });

  test('skip works at any moment', async ({ page }) => {
    await freezeClock(page);
    await page.goto('/?knobcut=test');
    await expect(page.locator('[data-match-cut]')).toHaveAttribute('data-frame', 'door');
    await page.getByRole('link', { name: 'Skip to the shop' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'skip');
    await expectShop(page);
  });

  test('keyboard: Enter cuts, Space finishes; skip has visible focus', async ({ page }) => {
    await freezeClock(page);
    await page.goto('/?knobcut=test');
    const cut = page.locator('[data-match-cut]');
    await expect(cut).toHaveAttribute('data-frame', 'door');
    await page.keyboard.press('Enter');
    await expect(cut).toHaveAttribute('data-frame', 'bag');
    await page.keyboard.press(' ');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'advanced');
    await expectShop(page);

    await page.goto('/?knobcut=test');
    await expect(cut).toHaveAttribute('data-frame', 'door');
    const skip = page.locator('[data-cut-skip]');
    for (let i = 0; i < 80 && !(await skip.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    const outline = await skip.evaluate(e => getComputedStyle(e).outlineStyle);
    expect(outline).toBe('solid');
    await shot(page, 'desktop-1440-test-keyboard-skip-focus');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'skip');
    await expectShop(page);
  });

  test('image failure bypasses to the shop', async ({ page }) => {
    await page.goto('/?knobcut=test-fail');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'load-failed');
    await expectShop(page);
    await shot(page, 'desktop-1440-image-failure-bypass');
  });

  test.describe('phone', () => {
    test.use(PHONE);
    test('390x844: tap cuts and tap finishes', async ({ page }) => {
      await freezeClock(page);
      await page.goto('/?knobcut=test');
      const cut = page.locator('[data-match-cut]');
      await expect(cut).toHaveAttribute('data-frame', 'door');
      await expect(page.locator('[data-header]')).toBeVisible();
      await shot(page, 'phone-390-test-door');
      await page.locator('[data-cut-advance]').tap();
      await expect(cut).toHaveAttribute('data-frame', 'bag');
      await shot(page, 'phone-390-test-bag');
      await page.locator('[data-cut-advance]').tap();
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'advanced');
      await expectShop(page);
    });

    test('390x844 image failure bypasses', async ({ page }) => {
      await page.goto('/?knobcut=test-fail');
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'load-failed');
      await expectShop(page);
    });
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('desktop goes straight to the shop, even in test mode', async ({ page }) => {
    await page.goto('/?knobcut=test');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'reduced-motion');
    await expectShop(page);
    await shot(page, 'desktop-1440-reduced-motion-shop');
  });
  test.describe('phone', () => {
    test.use({ ...PHONE, reducedMotion: 'reduce' });
    test('390x844 goes straight to the shop', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'reduced-motion');
      await expectShop(page);
      await shot(page, 'phone-390-reduced-motion-shop');
    });
  });
});
