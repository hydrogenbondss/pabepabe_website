#!/usr/bin/env node
/**
 * Diagnostic: exit-dock geometry against a running site.
 *   node scripts/validate-exit-dock.mjs
 * BASE_URL defaults to http://127.0.0.1:4173
 */
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];

await page.goto(`${base}/?journey=1`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__journey?.inspectExitDock);

const [a, b] = await page.evaluate(() => window.__journey.segments.exit);
const at = async (tx) => {
  await page.evaluate(p => window.__journey.jump(p), a + (b - a) * tx);
  return page.evaluate(() => window.__journey.inspectExitDock());
};

const hold = await at(0.02);
const mid = await at(0.5);
const aligned = await at(0.9);
const back = await at(0.02);

const check = (name, ok, detail) => {
  if (!ok) failures.push(`${name}: ${detail}`);
  else console.log(`ok  ${name}`);
};

check('hold is full and finite', hold.stageState === 'hold' && Number.isFinite(hold.frame?.width), JSON.stringify(hold.stageState));
check('mid approaches the dock', mid.stageState === 'docking' && mid.frame.width < hold.frame.width - 8 && mid.frame.width > mid.dock.width, `frame ${mid.frame?.width} dock ${mid.dock?.width}`);
check('aligned within 3px', aligned.delta && ['left', 'top', 'width', 'height'].every(k => Math.abs(aligned.delta[k]) <= 3), JSON.stringify(aligned.delta));
check('no NaN', [hold, mid, aligned].every(s => [s.frame, s.dock, s.delta].every(r => !r || Object.values(r).every(Number.isFinite))), 'non-finite rect');
check('reverse restores the hold', back.stageState === 'hold' && back.frame.width > mid.frame.width, back.stageState);

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('exit dock geometry holds');
