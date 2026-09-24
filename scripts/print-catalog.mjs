#!/usr/bin/env node
/* Prints the merged catalog for a quick human check: npm run catalog */
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const { PRODUCTS, catalogMeta } = await vite.ssrLoadModule('/lib/catalog.js');
console.log(`Synced ${catalogMeta.syncedAt} from ${catalogMeta.source}\n`);
for (const p of PRODUCTS) {
  const flags = [p.notable && '★', p.isNew && 'new'].filter(Boolean).join(' ');
  console.log(`${p.id.padEnd(42)} ${p.priceLabel.padEnd(16)} ${p.availability.label.padEnd(18)} ${p.series.name.padEnd(15)} ${flags}`);
  console.log(`   ${p.variants.map(v => `${v.name}${v.preorder ? ` [pre ${v.shipWindow ?? ''}]` : v.available ? '' : ' ×'}`).join(' · ')}`);
}
await vite.close();
