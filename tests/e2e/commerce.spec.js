import { test, expect } from '@playwright/test';
import { readCatalogSnapshot, readGridLater } from './helpers/catalog-fixture.js';

const snapshot = readCatalogSnapshot();
const GRID_LATER = readGridLater();

const HANDLES = snapshot.products.map(p => p.handle);
const VISIBLE = HANDLES.filter(id => !GRID_LATER.has(id)).length;

test.describe('product routes', () => {
  for (const handle of HANDLES) {
    test(`PDP resolves: ${handle}`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`/product.html?id=${handle}`);
      await expect(page.locator('.pdp__title')).toBeVisible();
      await expect(page.locator('[data-price]')).toHaveText(/^HK\$\d/);
      await expect(page.locator('.pdp__frame img').first()).toHaveJSProperty('complete', true);
      expect(await page.locator('input[name=variant]').count()).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });
  }

  test('unknown product shows a real not-found state', async ({ page }) => {
    await page.goto('/product.html?id=not-a-bag');
    await expect(page.getByRole('heading', { name: /does not exist/i })).toBeVisible();
  });
});

test.describe('collection', () => {
  test('cards resolve to their own product', async ({ page }) => {
    await page.goto('/collection.html');
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(VISIBLE);
    const first = cards.nth(3);
    const id = await first.getAttribute('data-product');
    await first.locator('.card__link').click();
    await expect(page).toHaveURL(new RegExp(`id=${id}`));
    await expect(page.locator('.pdp__title')).toBeVisible();
  });

  test('filters, sorts and deep-links', async ({ page }) => {
    await page.goto('/collection.html');
    await page.getByRole('button', { name: /^Sound Objects/ }).click();
    await expect(page).toHaveURL(/series=sound/);
    await expect(page.locator('.page-head__title')).toHaveText('Sound Objects');
    const n = await page.locator('.card').count();
    expect(n).toBeGreaterThan(3);

    await page.locator('[data-sort]').selectOption('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/);
    const prices = await page.locator('.card__price').allTextContents();
    const values = prices.map(p => Number(p.replace(/[^\d]/g, '')));
    expect(values).toEqual([...values].sort((a, b) => a - b));

    await page.reload();
    await expect(page.locator('.card')).toHaveCount(n);
    await expect(page.locator('[data-sort]')).toHaveValue('price-asc');
  });

  test('empty state and reset', async ({ page }) => {
    await page.goto('/collection.html?series=scenario&price=under-1000');
    await expect(page.locator('[data-empty]')).toBeVisible();
    await page.locator('[data-empty] [data-reset]').click();
    await expect(page.locator('.card')).toHaveCount(VISIBLE);
  });

  test('collection (exhibition) view', async ({ page }) => {
    await page.goto('/collection.html?collection=sound-practice');
    await expect(page.locator('.page-head__title')).toHaveText('Sound Practice');
  });
});

test.describe('cart and checkout handoff', () => {
  test('add, adjust, persist, hand off to Shopify', async ({ page }) => {
    await page.goto('/product.html?id=ocarina-bag');
    const variant = await page.locator('input[name=variant]:checked').inputValue();
    await page.locator('.pdp__buy [data-add]').click();
    const cart = page.getByRole('dialog', { name: 'Cart' });
    await expect(cart).toBeVisible();
    await expect(cart.locator('.cart-line')).toHaveCount(1);

    await cart.getByRole('button', { name: /Increase quantity/ }).click();
    await expect(cart.locator('.qty span')).toHaveText('2');
    await expect(page.locator('[data-cart-count]').first()).toHaveText('2');

    const href = await cart.locator('[data-checkout]').getAttribute('href');
    expect(href).toBe(`https://pabepabeofficial.com/cart/${variant}:2?ref=pabepabe-site`);

    await page.keyboard.press('Escape');
    await expect(cart).toBeHidden();

    await page.goto('/collection.html');
    await expect(page.locator('[data-cart-count]').first()).toHaveText('2');
    await page.locator('[data-open=cart]').first().click();
    await page.getByRole('dialog', { name: 'Cart' }).getByRole('button', { name: 'Remove' }).click();
    await expect(page.locator('[data-cart-empty]')).toBeVisible();
  });

  test('sold-out variants cannot be added', async ({ page }) => {
    await page.goto('/product.html?id=horn-bag');
    await expect(page.locator('.pdp__buy [data-add]')).toBeDisabled();
    await expect(page.locator('.pdp__buy [data-add]')).toHaveText('Sold out');
  });

  test('variant selection deep-links and updates price', async ({ page }) => {
    /* Any available preorder variant works — pick it from the snapshot so the
       test survives the merchant editing or closing preorders in the live store. */
    const target = snapshot.products
      .flatMap(sp => sp.variants.map(v => ({ sp, v })))
      .find(x => x.v.available && /pre-?order|delivery after/i.test(x.v.title));
    expect(target, 'an available preorder variant in the snapshot').toBeTruthy();
    await page.goto(`/product.html?id=${target.sp.handle}`);
    await page.locator('.option', { has: page.locator(`input[value="${target.v.id}"]`) }).click();
    await expect(page.locator('[data-stock]')).toHaveText(/Preorder/);
    await expect(page.locator('.pdp__buy [data-add]')).toHaveText('Preorder');
    const url = page.url();
    expect(url).toMatch(/variant=\d+/);
    await page.goto(url);
    await expect(page.locator('[data-stock]')).toHaveText(/Preorder/);
  });
});

test.describe('search and navigation', () => {
  test('search finds objects and synonyms', async ({ page }) => {
    await page.goto('/collection.html');
    await page.locator('[data-open=search]').first().click();
    const input = page.getByLabel('Search the objects');
    await expect(input).toBeFocused();
    await input.fill('rainboot');
    const rainbootCards = page.locator('[data-search-results] .card');
    await expect(rainbootCards.first()).toBeVisible();
    expect(await rainbootCards.count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator('[data-search-meta]')).toHaveText(/objects/);
    await input.fill('knob');
    await expect(page.locator('[data-search-results] .card').first()).toBeVisible();
    await input.fill('zzzz');
    await expect(page.locator('[data-search-meta]')).toHaveText(/Nothing matches/);
  });

  test('every internal link resolves @layout', async ({ page, request }) => {
    const seen = new Set();
    for (const path of ['/', '/collection.html', '/series.html', '/art-stories.html', '/about.html', '/product.html?id=knob-bag-large']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const hrefs = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
      for (const href of hrefs) {
        if (!href.startsWith('/') || href.startsWith('//')) continue;
        const clean = href.split('#')[0];
        if (!clean || seen.has(clean)) continue;
        seen.add(clean);
        const res = await request.get(clean);
        expect(res.status(), clean).toBe(200);
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  test('pages render without errors or horizontal overflow @layout', async ({ page }) => {
    for (const path of ['/collection.html', '/series.html', '/art-stories.html', '/about.html', '/product.html?id=lyre-bag', '/404.html']) {
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(1);
      expect(errors, path).toEqual([]);
    }
  });
});

test.describe('stock shown matches the synced Shopify snapshot', () => {
  /* Data-driven, so it stays true across syncs: whatever the snapshot says for
     each variant is what the PDP must show. Covers the products whose stock
     was stale before the 19 Oct re-sync. */
  for (const handle of ['flute-soft-bag', 'knob-bag-small', 'knob-mini', 'knob-bag-large']) {
    test(`PDP availability = snapshot: ${handle}`, async ({ page }) => {
      const snap = snapshot.products.find(p => p.handle === handle);
      expect(snap, handle).toBeTruthy();
      await page.goto(`/product.html?id=${handle}`);
      const inputs = page.locator('input[name=variant]');
      const n = await inputs.count();
      expect(n).toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        const id = Number(await inputs.nth(i).getAttribute('value'));
        const label = await inputs.nth(i).getAttribute('aria-label');
        const sv = snap.variants.find(v => v.id === id);
        expect(sv, `${handle} variant ${id}`).toBeTruthy();
        expect(label.endsWith(', sold out'), `${handle} "${sv.title}" (${label})`).toBe(!sv.available);
      }
      for (const want of [true, false]) {
        const ids = await inputs.evaluateAll(ns => ns.map(n => Number(n.value)));
        const sv = snap.variants.find(v => v.available === want && ids.includes(v.id));
        if (!sv) continue;
        await page.goto(`/product.html?id=${handle}&variant=${sv.id}`);
        await expect(page.locator(`input[name=variant][value="${sv.id}"]`)).toBeChecked();
        if (want) {
          await expect(page.locator('[data-stock]')).not.toHaveText(/sold out/i);
          await expect(page.locator('[data-buy] [data-add]')).toBeEnabled();
        } else {
          await expect(page.locator('[data-stock]')).toHaveText(/sold out/i);
          await expect(page.locator('[data-buy] [data-add]')).toBeDisabled();
        }
      }
    });
  }
});

test.describe('homepage featured row: three cards, laid out on purpose', () => {
  test('desktop: one row of three equal cards filling the width (no empty 4th column); phone: legible cards', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('[data-home-gravity]');
    const cards = row.locator('.card');
    await expect(cards).toHaveCount(3);
    const rb = await row.boundingBox();
    const bs = await cards.evaluateAll(ns => ns.map(n => n.getBoundingClientRect().toJSON()));
    const vw = page.viewportSize().width;
    if (vw > 1080) {
      expect(new Set(bs.map(b => Math.round(b.top))).size).toBe(1);
      for (const b of bs) expect(Math.abs(b.width - rb.width / 3)).toBeLessThan(3);
      expect(bs[2].right).toBeGreaterThan(rb.x + rb.width - 3);
    } else if (vw <= 760) {
      /* phone: first card full width, then two side by side, none squeezed */
      expect(Math.abs(bs[0].width - rb.width)).toBeLessThan(3);
      expect(Math.round(bs[1].top)).toBe(Math.round(bs[2].top));
      for (const b of bs) expect(b.width).toBeGreaterThanOrEqual(170);
    }
    /* names and prices fit without clipping, at a readable size */
    const text = await cards.evaluateAll(ns => ns.flatMap(n => [...n.querySelectorAll('*')]
      .filter(e => e.children.length === 0 && e.textContent.trim())
      .map(e => ({ t: e.textContent.trim(), clipped: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible', fs: parseFloat(getComputedStyle(e).fontSize) }))));
    for (const e of text) {
      expect(e.clipped, e.t).toBe(false);
      expect(e.fs, e.t).toBeGreaterThanOrEqual(11);
    }
  });
});
