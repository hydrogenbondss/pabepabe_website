/**
 * Which objects are currently notable — the scarce merchandising set
 * (home row, PDP lead frame). Card hover uses the same star on every card.
 *
 * Scarcity is the point: the catalog test fails if this list grows past
 * MAX_NOTABLE. The set below is PROVISIONAL — a human merchandising decision
 * that has not been made yet (docs/OPEN-DECISIONS.md #3).
 */
export const MAX_NOTABLE = 5;

export const NOTABLE = [
  { id: 'knob-bag-large', reason: 'Collection 10 lead object' },
  { id: 'knob-script-bag-long', reason: 'Newest silhouette' },
  { id: 'ocarina-bag', reason: 'Sound Objects signature' },
];

export const NOTABLE_IDS = new Set(NOTABLE.map(n => n.id));
