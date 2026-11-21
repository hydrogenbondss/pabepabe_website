import { test, expect } from '@playwright/test';
import { readCatalogSnapshot } from './helpers/catalog-fixture.js';

const snapshot = readCatalogSnapshot();

/* Any available preorder variant works — pick it from the snapshot so the test
   survives the merchant editing or closing preorders in the live store. */
const PREORDER = snapshot.products
  .flatMap(sp => sp.variants.map(v => ({ sp, v })))
  .find(x => x.v.available && /pre-?order|delivery after/i.test(x.v.title));

async function installSeven(page) {
  await page.evaluate(() => {
    const gallery = document.querySelector('[data-gallery]');
    const seed = gallery.querySelector('.pdp__frame');
    gallery.replaceChildren();
    for (let i = 0; i < 7; i += 1) {
      const frame = seed.cloneNode(true);
      frame.dataset.frameIndex = String(i);
      frame.dataset.frameCount = '7';
      if (i === 0) frame.dataset.lead = '';
      else delete frame.dataset.lead;
      gallery.append(frame);
    }
    gallery.dataset.frameCount = '7';
    const dashes = document.querySelector('[data-dashes]');
    if (dashes) {
      dashes.innerHTML = Array.from({ length: 7 }, (_, i) => `<i${i === 0 ? ' class="is-on"' : ''}></i>`).join('');
    }
  });
}

test.describe('PDP gallery of seven', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('does not give an odd final frame the full row', async ({ page }) => {
    await page.goto('/product.html?id=knob-mini');
    await installSeven(page);
    const frames = page.locator('.pdp__frame');
    await expect(frames).toHaveCount(7);
    const layout = await frames.evaluateAll((nodes) => nodes.map((node) => {
      const style = getComputedStyle(node);
      return {
        index: node.dataset.frameIndex,
        count: node.dataset.frameCount,
        column: style.gridColumn,
        row: style.gridRow,
      };
    }));
    expect(layout.every((frame) => frame.count === '7')).toBe(true);
    expect(layout.some((frame) => frame.column.replace(/\s/g, '') === '1/-1')).toBe(false);
    expect(layout[0].column.replace(/\s/g, '')).not.toBe('1/-1');
    expect(layout[0].row).toMatch(/span 2/);
    const lastPair = layout.slice(-2);
    expect(lastPair[0].column).not.toBe(lastPair[1].column);
    expect(lastPair.every((frame) => frame.column.replace(/\s/g, '') !== '1/-1')).toBe(true);
  });

  test('keeps the contract after a variant change', async ({ page }) => {
    expect(PREORDER, 'an available preorder variant in the snapshot').toBeTruthy();
    await page.goto(`/product.html?id=${PREORDER.sp.handle}&variant=${PREORDER.v.id}`);
    await expect(page.locator('[data-stock]')).toContainText(/preorder/i);
    const before = await page.locator('[data-gallery]').getAttribute('data-frame-count');
    const radio = page.locator('input[name=variant]:not(:checked)').first();
    await radio.check();
    await expect(page.locator('[data-gallery]')).toHaveAttribute('data-frame-count', /.+/);
    const frames = page.locator('.pdp__frame');
    const count = await frames.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(7);
    const columns = await frames.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).gridColumn.replace(/\s/g, '')));
    const accidental = columns.filter((column, index) => (
      count > 1 && column === '1/-1' && index === columns.length - 1 && index !== 0
    ));
    expect(accidental).toEqual([]);
    expect(before === null).toBe(false);
    const dashes = page.locator('[data-dashes] i');
    if (await dashes.count()) expect(await dashes.count()).toBe(count);
  });
});

test.describe('PDP gallery phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('swipes the horizontal gallery and moves the dash', async ({ page }) => {
    await page.goto('/product.html?id=knob-mini');
    await installSeven(page);
    const gallery = page.locator('[data-gallery]');
    await gallery.evaluate((node) => { node.scrollLeft = node.clientWidth; });
    await expect.poll(() => page.locator('[data-dashes] i.is-on').evaluate((node) => [...node.parentElement.children].indexOf(node))).toBeGreaterThan(0);
  });
});
