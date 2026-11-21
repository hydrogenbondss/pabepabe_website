import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();

/** Playwright must not import application JSON modules. Read the snapshot as text. */
export function readCatalogSnapshot() {
  const file = path.join(root, 'src/data/catalog.snapshot.json');
  return JSON.parse(readFileSync(file, 'utf8'));
}

/** GRID_LATER ids live in data/grid-later.js. Read them without loading the catalog module.
    The list may legitimately be empty (the shop showcases every object), so only
    check the export itself is there. */
export function readGridLater() {
  const src = readFileSync(path.join(root, 'src/data/grid-later.js'), 'utf8');
  if (!/GRID_LATER_IDS\s*=\s*\[/.test(src)) throw new Error('GRID_LATER_IDS is missing from src/data/grid-later.js');
  const ids = [...src.matchAll(/'([a-z0-9-]+)'/g)].map(match => match[1]);
  return new Set(ids);
}
