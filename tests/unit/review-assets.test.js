import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const FORBIDDEN = /runway-image-review|(?:door-(?:master|leaf|jamb)|hallway|match-plate|commerce-bridge)-candidate/;

function walk(dir, hits = []) {
  if (!existsSync(dir)) return hits;
  for (const name of readdirSync(dir)) {
    const abs = path.join(dir, name);
    const rel = path.relative(root, abs);
    if (FORBIDDEN.test(rel.split(path.sep).join('/'))) hits.push(rel);
    if (statSync(abs).isDirectory()) walk(abs, hits);
  }
  return hits;
}

function sourceReferences(dir, hits = []) {
  if (!existsSync(dir)) return hits;
  for (const name of readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (statSync(abs).isDirectory()) {
      sourceReferences(abs, hits);
      continue;
    }
    if (!/\.(html|css|js|mjs)$/.test(name)) continue;
    const text = readFileSync(abs, 'utf8');
    if (FORBIDDEN.test(text)) hits.push(path.relative(root, abs));
  }
  return hits;
}

describe('review candidates stay out of production', () => {
  it('does not place review plates under public or in dist', () => {
    expect(walk(path.join(root, 'public'))).toEqual([]);
    expect(walk(path.join(root, 'dist'))).toEqual([]);
  });

  it('does not reference review plates from files Vite emits', () => {
    expect(sourceReferences(path.join(root, 'src'))).toEqual([]);
  });

  it('keeps only the review note and a small contact sheet in git', () => {
    const tracked = execFileSync('git', ['ls-files', 'build/runway-image-review'], {
      cwd: root,
      encoding: 'utf8',
    }).trim().split('\n').filter(Boolean).sort();
    expect(tracked).toEqual([
      'build/runway-image-review/REVIEW.md',
      'build/runway-image-review/contact-sheet.webp',
    ]);
    const sheet = path.join(root, 'build/runway-image-review/contact-sheet.webp');
    expect(statSync(sheet).size).toBeLessThanOrEqual(400 * 1024);
  });
});
