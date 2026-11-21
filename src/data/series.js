/**
 * Series = families of objects. Collections (collections.js) = exhibitions.
 * A product belongs to exactly one of each.
 *
 * `confirm: true` marks mappings made during the rebuild that the brand has
 * not yet signed off. See docs/OPEN-DECISIONS.md.
 * (2026-11-21: furniture + scenario resolved against live store copy —
 * "Collection 10 : Living/Room - Furniture Print Net bag" on the store PDP,
 * and "Scenario Tote" is the brand's own product name.)
 */
export const SERIES = [
  {
    id: 'knob',
    name: 'KNOB',
    line: 'The door knob, promoted to closure.',
    subline: 'It still turns.',
    world: 'editorial/editorial-tiles',
  },
  {
    id: 'script',
    name: 'KNOB Script',
    line: 'The KNOB, redrawn with a sharper line.',
    subline: 'Expands when the project does.',
    world: 'editorial/editorial-wall',
  },
  {
    id: 'sound',
    name: 'Sound Objects',
    line: 'Instruments, rehearsed as bags.',
    subline: 'From Collection 07: Sound Practice.',
    world: 'body/lyre-bag-b',
  },
  {
    id: 'socket',
    name: 'Socket',
    line: 'No current inside. Only your things.',
    subline: 'Switches and sockets, disconnected.',
    world: 'editorial/hero-campaign',
  },
  {
    id: 'rainboot',
    name: 'Rainboot',
    line: 'One boot. Weather irrelevant.',
    subline: 'No foot required.',
    world: 'body/rainboot-earpod-b',
  },
  {
    id: 'furniture',
    name: 'Furniture Print',
    line: 'A chair and a table, flattened for travel.',
    subline: 'From the current exhibition.',
    world: null,
  },
  {
    id: 'scenario',
    name: 'Scenario',
    line: 'A tote, currently on fire.',
    subline: 'Five hours of hand-stitching per flame.',
    world: null,
  },
];

export const SERIES_BY_ID = Object.fromEntries(SERIES.map(s => [s.id, s]));
