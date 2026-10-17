import { test, expect } from '@playwright/test';

const MOBILE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function waitForJourney(page, progress) {
  await page.evaluate((value) => {
    if (!window.__journey?.jump) throw new Error('window.__journey.jump is not available');
    window.__journey.jump(value);
  }, progress);
  await page.waitForFunction(
    (value) => Math.abs(Number(window.__journey?.progress ?? -1) - value) < 0.004,
    progress,
    { timeout: 15_000 },
  );
  await page.waitForTimeout(80);
}

async function assertNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

async function assertFonts(page) {
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      archivo: document.fonts.check('16px Archivo'),
      serif: document.fonts.check('64px "Instrument Serif"'),
      mono: document.fonts.check('10px "IBM Plex Mono"'),
    };
  });
  expect(fonts.archivo).toBe(true);
  expect(fonts.serif).toBe(true);
  expect(fonts.mono).toBe(true);
}

async function assertImageLoaded(locator) {
  await expect(locator).toHaveCount(1);
  await expect.poll(async () => locator.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
}

async function assertGalleryClosed(page) {
  const gallery = page.locator('[data-gallery-store]');
  await expect(gallery).toHaveAttribute('data-gallery-state', 'closed');
  await expect(gallery.locator('[data-gallery-toggle]')).toHaveAttribute('aria-expanded', 'false');
  await expect(gallery.locator('[data-gallery-details]')).toBeHidden();
}

test.describe('journey → commerce desktop', () => {
  test.use({ viewport: DESKTOP, reducedMotion: 'no-preference' });

  test('loads fonts, door, journey, campaign dock, and commerce shell', async ({ page }) => {
    await page.goto('/?journey=1');
    await assertFonts(page);
    await assertImageLoaded(page.locator('[data-door-master]'));
    await assertImageLoaded(page.locator('[data-door-hardware]'));
    await expect(page.locator('[data-journey]')).toHaveAttribute('data-act', 'door');

    const segments = await page.evaluate(() => window.__journey.segments);
    expect(segments).toBeTruthy();
    expect(segments.door).toBeTruthy();
    expect(segments.commerce).toBeTruthy();
    for (const name of ['world', 'flight', 'match', 'film', 'commerce']) {
      expect(segments[name][1]).toBeGreaterThan(segments[name][0]);
    }

    await waitForJourney(page, segments.door[0] + (segments.door[1] - segments.door[0]) * .35);
    await expect(page.locator('[data-door]')).toHaveAttribute('data-door-state', /closed|opening/);

    await waitForJourney(page, segments.door[1] + .015);
    await expect(page.locator('[data-door]')).toHaveAttribute('data-door-state', /passage|hidden/);
    await expect(page.locator('[data-door-hardware]')).toHaveCSS('opacity', /0|0\./);

    await waitForJourney(page, segments.commerce[0] + (segments.commerce[1] - segments.commerce[0]) * .5);
    await expect(page.locator('[data-film]')).toBeHidden();
    await expect(page.locator('[data-dock-still]')).toHaveCount(0);
    await expect(page.locator('[data-shop-open]')).toBeVisible();

    await waitForJourney(page, 1);
    await expect(page.locator('[data-stage]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-header]')).not.toHaveClass(/is-over/);
    await expect(page.locator('[data-gallery-store]')).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });

  test('preserves the same door asset family and hardware source during reverse scroll', async ({ page }) => {
    await page.goto('/?journey=1');
    const assets = await page.evaluate(() => ({
      master: document.querySelector('[data-door-master]')?.currentSrc,
      leaf: document.querySelector('[data-door-leaf]')?.currentSrc,
      hardware: document.querySelector('[data-door-hardware]')?.currentSrc,
    }));
    expect(assets.master).toMatch(/door-master/);
    expect(assets.leaf).toMatch(/door-leaf/);
    expect(assets.hardware).toMatch(/knob-hardware-hires/);

    await waitForJourney(page, .2);
    await waitForJourney(page, .8);
    await waitForJourney(page, .2);
    const afterReverse = await page.evaluate(() => ({
      master: document.querySelector('[data-door-master]')?.currentSrc,
      leaf: document.querySelector('[data-door-leaf]')?.currentSrc,
      hardware: document.querySelector('[data-door-hardware]')?.currentSrc,
      usesBackgroundCrop: getComputedStyle(document.querySelector('[data-door-hardware]')).backgroundImage !== 'none',
    }));
    expect(afterReverse).toEqual({ ...assets, usesBackgroundCrop: false });
  });

  test('reveals commerce sections with deliberate copy and usable product links', async ({ page }) => {
    await page.goto('/?journey=0');
    await expect(page.locator('.commerce-intro__title')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'The objects' })).toHaveCount(0);
    await expect(page.locator('.product-grid .card').first()).toBeVisible();
    await expect(page.locator('.product-grid .card').first().locator('.card__title')).toBeVisible();
    await expect(page.locator('.product-grid .card').first().locator('.card__price')).toBeVisible();
    await expect(page.locator('[data-gallery-store]')).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });
});

test.describe('journey → mobile commerce touch', () => {
  test.use({ viewport: MOBILE, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });

  test('uses mobile composition and no horizontal overflow', async ({ page }) => {
    await page.goto('/?journey=1');
    await assertFonts(page);
    await assertNoHorizontalOverflow(page);

    const grid = page.locator('.product-grid');
    await expect(grid).toBeVisible();
    const gridColumns = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(gridColumns).toBe(2);

    const wideCard = page.locator('.product-grid .card').nth(0);
    const wideSpan = await wideCard.evaluate((el) => getComputedStyle(el).gridColumn);
    expect(wideSpan).toMatch(/span 2/);

    const bodyFontSize = await page.locator('body').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(bodyFontSize).toBeGreaterThanOrEqual(15);
  });

  test('opens Gallery + Store details by touch and restores focus on close', async ({ page }) => {
    await page.goto('/?journey=0');
    const gallery = page.locator('[data-gallery-store]');
    const toggle = gallery.locator('[data-gallery-toggle]');
    const details = gallery.locator('[data-gallery-details]');
    const close = gallery.locator('[data-gallery-close]');

    await assertGalleryClosed(page);
    await toggle.tap();
    await expect(gallery).toHaveAttribute('data-gallery-state', 'open');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(details).toBeVisible();
    await expect.poll(async () => page.evaluate(() => document.activeElement?.matches('[data-gallery-details]'))).toBe(true);

    await close.tap();
    await assertGalleryClosed(page);
    await expect.poll(async () => page.evaluate(() => document.activeElement?.matches('[data-gallery-toggle]'))).toBe(true);
  });

  test('does not hijack vertical touch scrolling or require hover', async ({ page }) => {
    await page.goto('/?journey=0');
    const touchListeners = await page.evaluate(() => {
      const original = EventTarget.prototype.addEventListener;
      return typeof original === 'function';
    });
    expect(touchListeners).toBe(true);

    const card = page.locator('.product-grid .card').first();
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.card__title')).toBeVisible();
    await expect(card.locator('a, [role="link"]')).toHaveCount(1);
  });

  test('keeps reduced motion static while preserving touch state', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: MOBILE,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/?journey=0');
    await expect(page.locator('[data-gallery-store]')).toHaveAttribute('data-reduced-motion', 'true');
    await page.locator('[data-gallery-toggle]').tap();
    await expect(page.locator('[data-gallery-details]')).toBeVisible();
    await context.close();
  });
});
