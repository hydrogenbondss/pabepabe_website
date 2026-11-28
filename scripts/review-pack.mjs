#!/usr/bin/env node
/**
 * Captures a review pack (screens + homepage scroll video) for outside feedback.
 *   npm run preview   (in another terminal)
 *   node scripts/review-pack.mjs [outDir]
 * Then: python3 scripts/review-pack-sheets.py [outDir]
 */
import { chromium, devices } from '@playwright/test';
import { mkdir, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const B = 'http://127.0.0.1:4631';
const OUT = process.argv[2] ?? path.join(os.homedir(), 'Desktop/pabepabe-review');
const RAW = path.join(OUT, 'raw');
await mkdir(RAW, { recursive: true });

const browser = await chromium.launch();

async function journeyFrames(ctxOpts, prefix, points) {
  const page = await (await browser.newContext(ctxOpts)).newPage();
  await page.goto(`${B}/?journey=1`, { waitUntil: 'networkidle' });
  for (const [label, p] of points) {
    await page.evaluate(v => window.__journey.jump(v), p);
    await page.waitForTimeout(p > 0.55 && p < 0.9 ? 1500 : 900);
    await page.screenshot({ path: path.join(RAW, `${prefix}-${p.toFixed(3)}-${label}.png`) });
  }
  await page.context().close();
}

const desktop = { viewport: { width: 1440, height: 900 } };
const phone = { ...devices['iPhone 14'] };

await journeyFrames(desktop, 'desk', [
  ['door', 0], ['push', 0.1], ['threshold', 0.17], ['through', 0.215],
  ['world', 0.3], ['world-2', 0.4], ['film-entry', 0.585], ['film', 0.7], ['dock', 0.965], ['shop', 1],
]);
await journeyFrames(phone, 'phone', [
  ['door', 0], ['threshold', 0.15], ['world', 0.3], ['world-2', 0.4], ['film', 0.7], ['dock', 0.96], ['shop', 1],
]);

async function shot(ctxOpts, url, file, { full = false, scrollTo } = {}) {
  const page = await (await browser.newContext(ctxOpts)).newPage();
  await page.goto(`${B}${url}`, { waitUntil: 'networkidle' });
  if (scrollTo) await page.locator(scrollTo).scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(RAW, file), fullPage: full });
  await page.context().close();
}

await shot(desktop, '/collection.html', 'shop-collection-desktop.png');
await shot(phone, '/collection.html', 'shop-collection-phone.png');
await shot(desktop, '/product.html?id=knob-bag-large', 'shop-pdp-desktop.png');
await shot(phone, '/product.html?id=ocarina-bag', 'shop-pdp-phone.png');
await shot(desktop, '/art-stories.html', 'shop-art-stories.png');

/* homepage below the journey: capture the shop sections as one tall image */
{
  const page = await (await browser.newContext(desktop)).newPage();
  await page.goto(`${B}/?journey=0`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const top = await page.locator('[data-shop-open]').evaluate(n => n.getBoundingClientRect().top + scrollY);
  const bottom = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: path.join(RAW, 'home-shop-sections.png'), fullPage: true, clip: { x: 0, y: top, width: 1440, height: bottom - top } });
  await page.context().close();
}

/* scroll-through video: a steady human-ish scroll from door to shop */
{
  const vdir = path.join(OUT, 'video-tmp');
  const ctx = await browser.newContext({ ...desktop, recordVideo: { dir: vdir, size: { width: 1280, height: 800 } } });
  const page = await ctx.newPage();
  await page.goto(`${B}/?journey=1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const end = await page.evaluate(() => {
    const j = document.querySelector('[data-journey]');
    return j.offsetHeight - innerHeight + 900;
  });
  const steps = 420;
  for (let i = 0; i <= steps; i++) {
    await page.mouse.wheel(0, end / steps);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(2500);
  await ctx.close();
  const [file] = await readdir(vdir);
  await rename(path.join(vdir, file), path.join(OUT, 'homepage-scroll.webm'));
  await rm(vdir, { recursive: true, force: true });
}

await browser.close();
console.log('Captured to', OUT);
