import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();

/** Playwright must not import application JSON modules. Read the snapshot as text. */
export function readCatalogSnapshot() {
  const file = path.join(root, 'src/data/catalog.snapshot.json');
  return JSON.parse(readFileSync(file, 'utf8'));
}

/** GRID_LATER stays defined in catalog.js. This reads that set without loading the module. */
export function readGridLater() {
  const src = readFileSync(path.join(root, 'src/lib/catalog.js'), 'utf8');
  const block = src.match(/export const GRID_LATER = new Set\(\[([\s\S]*?)\]\)/);
  if (!block) throw new Error('GRID_LATER is missing from src/lib/catalog.js');
  return new Set([...block[1].matchAll(/'([^']+)'/g)].map(match => match[1]));
}
