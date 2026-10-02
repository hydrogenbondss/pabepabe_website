import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEAT_ORDER, COMPOSITIONS } from '../../src/experience/config.js';

const journey = readFileSync(path.join(process.cwd(), 'src/experience/journey.js'), 'utf8');

describe('journey segments', () => {
  it('does not collapse every beat after the door', () => {
    expect(journey).not.toMatch(/if \(k !== 'door'\) s\[k\] = 0/);
    expect(BEAT_ORDER).toEqual(['door', 'flight', 'match', 'film', 'commerce']);
  });

  it('gives every post-door beat a positive length on desktop and mobile', () => {
    for (const layout of ['desktop', 'mobile']) {
      const segments = COMPOSITIONS[layout].segments;
      expect(segments.door).toBeGreaterThan(0);
      expect(segments.door).toBeGreaterThan(segments.flight);
      for (const name of ['flight', 'match', 'film', 'commerce']) {
        expect(segments[name]).toBeGreaterThan(0);
      }
      expect(COMPOSITIONS.mobile.segments.door).toBeLessThan(COMPOSITIONS.desktop.segments.door);
    }
  });
});
