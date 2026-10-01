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

async function expectActive(page, name) {
  const names = ['object', 'lift', 'hall', 'aperture', 'film'];
  await page.waitForFunction(
    (expected) => {
      const state = window.__storytelling.inspect();
      return state.phase === expected && state.activeOverlay === expected;
    },
    name,
    { timeout: 5_000 },
  );
  const state = await page.evaluate(() => window.__storytelling.inspect());
  expect(state.activeOverlay).toBe(name);
  expect(state.phase).toBe(name);
  for (const id of names) {
    const node = overlay(page, id);
    if (id === name) {
      await expect(node).toBeVisible();
      await expect(node).toHaveAttribute('aria-hidden', 'false');
    } else {
      await expect(node).toBeHidden();
      await expect(node).toHaveAttribute('aria-hidden', 'true');
    }
  }
}

async function showFilmLayer(page, layer) {
  await page.evaluate((next) => {
    const film = document.querySelector('[data-film]');
    film.hidden = false;
    film.style.visibility = 'visible';
    film.style.display = 'block';
    film.dataset.layer = next;
  }, layer);
  await page.waitForFunction(
    (next) => {
      const state = window.__storytelling.inspect();
      return state.filmLayer === next && (next === 'last' ? state.phase === 'return' : state.phase === (next === 'video' ? 'film' : 'aperture'));
    },
    layer,
    { timeout: 5_000 },
  );
}

test.describe('storytelling scenes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?journey=1');
    await page.waitForFunction(() => window.__journey && window.__storytelling);
  });

  test('object beat shows the object overlay', async ({ page }) => {
    await midpoint(page, 'object');
    await expectActive(page, 'object');
    await expect(overlay(page, 'object')).toContainText('THE OBJECT HAS LEFT THE FLOOR.');
  });

  test('line beat shows the lift overlay', async ({ page }) => {
    await midpoint(page, 'line');
    await expectActive(page, 'lift');
    await expect(overlay(page, 'lift')).toContainText('IT KNOWS THE WAY OUT.');
  });

  test('scale, rupture, and coexist show the hall overlay', async ({ page }) => {
    for (const beat of ['scale', 'rupture', 'coexist']) {
      await midpoint(page, beat);
      await expectActive(page, 'hall');
    }
    await expect(overlay(page, 'hall')).toContainText('FOLLOW THE STRANGE THING.');
  });

  test('a visible first film layer shows the aperture line', async ({ page }) => {
    await midpoint(page, 'object');
    await showFilmLayer(page, 'first');
    await expectActive(page, 'aperture');
    await expect(overlay(page, 'aperture')).toContainText('THE ROOM BECOMES A FILM.');
  });

  test('a visible video layer shows the film index', async ({ page }) => {
    await midpoint(page, 'object');
    await showFilmLayer(page, 'video');
    await expectActive(page, 'film');
    await expect(overlay(page, 'film')).toContainText('CAMPAIGN 01 / IN MOTION');
    await expect(overlay(page, 'film').locator('.story-overlay__title')).toHaveCount(0);
  });

  test('a visible last layer returns and hides the overlays', async ({ page }) => {
    await midpoint(page, 'hold');
    await showFilmLayer(page, 'last');
    const state = await page.evaluate(() => window.__storytelling.inspect());
    expect(state.phase).toBe('return');
    expect(state.activeOverlay).toBeNull();
    for (const name of ['object', 'lift', 'hall', 'aperture', 'film']) {
      await expect(overlay(page, name)).toBeHidden();
      await expect(overlay(page, name)).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('progress 1 settles commerce and hides the overlays', async ({ page }) => {
    await goToProgress(page, 1);
    await page.waitForFunction(() => window.__storytelling.inspect().phase === 'commerce');
    const state = await page.evaluate(() => window.__storytelling.inspect());
    expect(state.phase).toBe('commerce');
    expect(state.activeOverlay).toBeNull();
    expect(state.progress).toBeGreaterThanOrEqual(0.999);
    for (const name of ['object', 'lift', 'hall', 'aperture', 'film']) {
      await expect(overlay(page, name)).toBeHidden();
    }
  });

  test('reduced motion keeps the object line', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?journey=1');
    await page.waitForFunction(() => window.__storytelling);
    await page.evaluate(() => {
      const root = document.querySelector('[data-journey]');
      root.dataset.beat = 'object';
      root.dataset.act = 'object';
    });
    await expectActive(page, 'object');
    const title = overlay(page, 'object').locator('.story-overlay__title');
    await expect(title).toHaveText('THE OBJECT HAS LEFT THE FLOOR.');
    const animation = await overlay(page, 'object').locator('.story-overlay__copy').evaluate((el) => getComputedStyle(el).animationName);
    expect(animation).toBe('none');
  });

  test('the controller does not change journey progress', async ({ page }) => {
    await midpoint(page, 'line');
    const before = await page.evaluate(() => window.__journey.progress);
    const after = await page.evaluate(() => {
      window.__storytelling.sync();
      return window.__journey.progress;
    });
    expect(after).toBe(before);
  });
});
