#!/usr/bin/env node
/**
 * Diagnostic stills of the exit dock. Not a CI gate.
 *   node scripts/capture-exit-dock.mjs
 * Writes artifacts/exit-dock/. BASE_URL defaults to http://127.0.0.1:4173
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const out = 'artifacts/exit-dock';
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${base}/?journey=1`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__journey?.jump);

const [a, b] = await page.evaluate(() => window.__journey.segments.exit);
for (const tx of [0.02, 0.5, 0.92]) {
  await page.evaluate(p => window.__journey.jump(p), a + (b - a) * tx);
  const info = await page.evaluate(() => window.__journey.inspectExitDock());
  const name = String(tx).replace('.', '');
  await page.screenshot({ path: `${out}/exit-${name}.png` });
  console.log(`exit ${tx}  ${info.stageState}  delta ${JSON.stringify(info.delta)}`);
}

await browser.close();
console.log(`wrote ${out}/`);
