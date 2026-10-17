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

test.describe('production: restored spatial journey', () => {
  test('desktop starts at the door and scroll reveals the object-world', async ({ page }) => {
    await page.goto('/');
    const journey = page.locator('[data-journey]');
    await expect(journey).toHaveAttribute('data-act', 'door');
    await expect(journey).toBeVisible();
    await expect(page.locator('[data-door]')).toBeVisible();
    await expect(page.locator('[data-match-cut]')).toBeHidden();
    await expect(page.locator('[data-flight-cutout]')).toHaveAttribute('src', /IMG_3608|assets\/IMG_/);
    const segments = await page.evaluate(() => window.__journey.segments);
    expect(segments.door).toBeTruthy();
    expect(segments.world).toBeTruthy();
    expect(segments.flight).toBeTruthy();
    await page.evaluate(p => window.__journey.scrollToProgress(p), segments.door[1] + 0.02);
    await expect(journey).toHaveAttribute('data-act', 'world');
    await expect(page.locator('.hall')).toBeVisible();
    await expect(page.locator('[data-objects] .obj')).toHaveCount(5);
    await noBannedEntranceCopy(page);
    await shot(page, 'desktop-1440-restored-world');
  });

  test.describe('phone', () => {
    test.use(PHONE);
    test('390x844 starts with centered door and no horizontal overflow', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('[data-journey]')).toHaveAttribute('data-act', 'door');
      await expect(page.locator('[data-door]')).toBeVisible();
      const h = await page.locator('[data-header] .header__bar').evaluate(e => e.getBoundingClientRect().height);
      expect(Math.round(h)).toBe(52);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      await shot(page, 'phone-390-restored-door');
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

/* Real network delay: ?knobcut=test-net loads /__knobcut-test/*.svg, served
   here after a deliberate delay. */
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><rect width="100%" height="100%" fill="#222"/></svg>';
async function slowSlates(page, delayMs) {
  await page.route('**/__knobcut-test/*.svg', async route => {
    await new Promise(r => setTimeout(r, delayMs));
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }).catch(() => {});
  });
}
async function expectShopUsable(page) {
  await expect(page.locator('[data-match-cut]')).toBeHidden();
  await expect(page.locator('main [inert]')).toHaveCount(0);
  await expect(page.locator('main [aria-hidden="true"][data-knob-cut-locked]')).toHaveCount(0);
  const card = page.locator('[data-home-new] .card a, [data-home-new] a').first();
  await expect(card).toBeVisible();
  await card.focus();
  await expect(card).toBeFocused();
}

test.describe('delayed image loading', () => {
  test('shop stays usable during preload; entrance appears only once both photos are ready', async ({ page }) => {
    await slowSlates(page, 1500);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' }); /* load event would wait for the slow photos */
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'loading');
    /* the page has already scrolled itself to the shop during init; that must not cancel */
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
    /* sampled through the delay: never a blank navy overlay, shop never locked */
    for (let i = 0; i < 4; i++) {
      expect(await page.locator('[data-match-cut]').isHidden()).toBe(true);
      expect(await page.locator('main [inert]').count()).toBe(0);
      await page.waitForTimeout(250);
    }
    await expect(page.locator('[data-home-new] .card').first()).toBeVisible();
    await expect(page.locator('[data-match-cut]')).toHaveAttribute('data-frame', /door|bag/, { timeout: 5000 });
    await expect(page.locator('[data-match-cut]')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'done', { timeout: 5000 });
    await expectShop(page);
  });

  test('a timed-out entrance never appears later', async ({ page }) => {
    await slowSlates(page, 4000);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' }); /* load event would wait for the slow photos */
    await expectShopUsable(page);
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'load-timeout', { timeout: 4000 });
    await page.waitForTimeout(3000); /* past the moment the slow photos arrive */
    await expect(page.locator('[data-match-cut]')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'load-timeout');
    await expectShopUsable(page);
  });

  test('browsing during preload cancels the cut for good', async ({ page }) => {
    await slowSlates(page, 1500);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' }); /* load event would wait for the slow photos */
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'loading');
    await page.keyboard.press('Tab');
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'interacted');
    await page.waitForTimeout(2500);
    await expect(page.locator('[data-match-cut]')).toBeHidden();
    await expectShopUsable(page);
  });

  test('scrolling during preload cancels the cut for good', async ({ page }) => {
    await slowSlates(page, 1500);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' }); /* load event would wait for the slow photos */
    await page.mouse.wheel(0, 600);
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'interacted');
    await page.waitForTimeout(2500);
    await expect(page.locator('[data-match-cut]')).toBeHidden();
  });
});

test.describe('manual advance timing', () => {
  for (const how of ['click', 'Enter']) {
    test(`${how} at 100ms: the bag frame still gets its full 600ms hold`, async ({ page }) => {
      await freezeClock(page);
      await page.goto('/?knobcut=test');
      const cut = page.locator('[data-match-cut]');
      await expect(cut).toHaveAttribute('data-frame', 'door');
      await page.clock.runFor(100);
      if (how === 'click') await page.locator('[data-cut-advance]').click();
      else await page.keyboard.press('Enter');
      await expect(cut).toHaveAttribute('data-frame', 'bag');
      await page.clock.runFor(350); /* t=450: the old door timer must not advance again */
      await expect(cut).toHaveAttribute('data-frame', 'bag');
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'bag');
      await page.clock.runFor(200); /* t=650: bag shown 550ms */
      await expect(cut).toHaveAttribute('data-frame', 'bag');
      await page.clock.runFor(100); /* t=750: bag hold of 600ms done */
      await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'complete');
      await expectShop(page);
    });
  }

  test('automatic sequence: door 400ms, bag 600ms, done by 1000ms', async ({ page }) => {
    await freezeClock(page);
    await page.goto('/?knobcut=test');
    const cut = page.locator('[data-match-cut]');
    await expect(cut).toHaveAttribute('data-frame', 'door');
    await page.clock.runFor(390);
    await expect(cut).toHaveAttribute('data-frame', 'door');
    await page.clock.runFor(20);
    await expect(cut).toHaveAttribute('data-frame', 'bag');
    await page.clock.runFor(570);
    await expect(cut).toHaveAttribute('data-frame', 'bag');
    await page.clock.runFor(30);
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'complete');
  });

  test('the cut is always over by 1.5s', async ({ page }) => {
    await freezeClock(page);
    await page.goto('/?knobcut=test');
    const cut = page.locator('[data-match-cut]');
    await expect(cut).toHaveAttribute('data-frame', 'door');
    await page.clock.runFor(1500);
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'done');
  });
});

test.describe('scrolling during preload', () => {
  test('a scroll with no pointer event (as a native scrollbar drag can be) cancels the cut', async ({ page }) => {
    await slowSlates(page, 1500);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut', 'loading');
    await page.waitForTimeout(150); /* past the two-frame arming delay */
    await page.evaluate(() => window.scrollBy(0, -400)); /* scroll only: no pointer, wheel or key */
    await expect(page.locator('html')).toHaveAttribute('data-knob-cut-reason', 'scrolled');
    await page.waitForTimeout(2500);
    await expect(page.locator('[data-match-cut]')).toBeHidden();
    await expectShopUsable(page);
  });

  test('a tiny scroll nudge under 24px does not cancel the cut', async ({ page }) => {
    await slowSlates(page, 1200);
    await page.goto('/?knobcut=test-net', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(150);
    await page.evaluate(() => window.scrollBy(0, -10));
    await expect(page.locator('[data-match-cut]')).toBeVisible({ timeout: 5000 });
  });

});
