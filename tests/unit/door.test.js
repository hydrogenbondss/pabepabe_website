import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOOR } from '../../src/experience/config.js';
import { DOOR_STATES, doorStateAt, hardwareOpacity, leafTurnDegrees } from '../../src/experience/unified-door.js';

const read = (file) => readFileSync(path.join(process.cwd(), file), 'utf8');
const journey = read('src/experience/journey.js');
const html = read('src/index.html');
const css = read('src/styles/journey.css');

describe('unified door', () => {
  it('walks closed → opening → passage → world', () => {
    expect(DOOR_STATES.map(s => s.id)).toEqual(['closed', 'opening', 'passage', 'world']);
    const samples = [0, 0.1, 0.28, 0.48, 0.7].map(doorStateAt);
    expect(samples).toEqual(['closed', 'closed', 'opening', 'passage', 'world']);
    let prev = -1;
    for (const state of DOOR_STATES) {
      expect(state.from).toBeGreaterThanOrEqual(prev);
      expect(state.to).toBeGreaterThan(state.from);
      prev = state.from;
    }
    expect(DOOR_STATES.at(-1).to).toBe(1);
  });

  it('points hardware at the transparent cutout, shared by every layout', () => {
    expect(DOOR.hardware).toBe('/assets/cutouts/knob-hardware-hires.png');
    expect(DOOR.master).toBe('/assets/world/door-master.webp');
    expect(DOOR.leaf).toBe('/assets/world/door-leaf.webp');
    expect(html).toContain(DOOR.master);
    expect(html).toContain(DOOR.leaf);
    expect(html).toContain(DOOR.hardware);
    expect(html.match(/door-master\.webp/g)).toHaveLength(2);
    expect(html).not.toMatch(/door-closed|door-ajar/);
  });

  it('does not crop a door plate into the hardware', () => {
    expect(journey).not.toContain('setKnobImage');
    expect(journey).not.toMatch(/backgroundImage\s*=/);
    expect(journey).not.toMatch(/door-ajar|door-closed/);
    expect(css).not.toMatch(/\.unified-door__hardware[^{]*\{[^}]*background/);
    expect(html).not.toContain('data-knob');
  });

  it('does not rotate the leaf when motion is reduced', () => {
    expect(leafTurnDegrees(0.3, true)).toBe(0);
    expect(leafTurnDegrees(0, false)).toBe(0);
    expect(leafTurnDegrees(0.3, false)).toBeLessThan(0);
    expect(hardwareOpacity(0.2)).toBe(1);
    expect(hardwareOpacity(0.7)).toBe(0);
    expect(hardwareOpacity(0.48)).toBeGreaterThan(0);
    expect(hardwareOpacity(0.48)).toBeLessThan(1);
  });
});
