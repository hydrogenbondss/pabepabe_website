#!/usr/bin/env node
/**
 * Visual review helper.
 *   node scripts/shoot.mjs <url> <out.png> [--mobile] [--full] [--scroll=<px|fraction>] [--wait=<ms>] [--reduce]
 * --scroll accepts pixels (1200) or a fraction of the document height (0.4).
 */
import { chromium, devices } from '@playwright/test';

const [url, out, ...flags] = process.argv.slice(2);
const flag = name => flags.find(f => f.startsWith(`--${name}`));
const val = name => flag(name)?.split('=')[1];

const browser = await chromium.launch();
const context = await browser.newContext({
  ...(flag('mobile') ? devices['iPhone 14'] : { viewport: { width: 1440, height: 900 } }),
  reducedMotion: flag('reduce') ? 'reduce' : 'no-preference',
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
if (flag('progress')) {
  for (const p of val('progress').split(',').map(Number)) {
    await page.evaluate(v => window.__journey.jump(v), p);
    await page.waitForTimeout(Number(val('wait') ?? 1600));
    const file = out.replace('.png', `-${String(p).replace('.', '')}.png`);
    await page.screenshot({ path: file });
  }
  if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
  await browser.close();
  process.exit(0);
}
if (flag('scroll')) {
  const s = Number(val('scroll'));
  await page.evaluate(v => {
    const y = v <= 1 ? v * (document.documentElement.scrollHeight - innerHeight) : v;
    window.scrollTo(0, y);
  }, s);
}
await page.waitForTimeout(Number(val('wait') ?? 900));
await page.screenshot({ path: out, fullPage: Boolean(flag('full')) });
if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'));
await browser.close();
