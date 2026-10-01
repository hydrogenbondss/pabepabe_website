/**
 * One door, one leaf, one piece of hardware.
 * Progress is local to the door segment (0 = shut, 1 = handed to the world).
 * unified-door.css / unified-door.js were not in the repo; this is that controller.
 */

export const DOOR_STATES = [
  { id: 'closed', from: 0, to: 0.16 },
  { id: 'opening', from: 0.16, to: 0.42 },
  { id: 'passage', from: 0.42, to: 0.55 },
  { id: 'world', from: 0.55, to: 1 },
];

const OPEN_DEG = -68;

export function doorStateAt(t) {
  const p = Math.min(1, Math.max(0, t));
  for (const state of DOOR_STATES) {
    if (p < state.to || state.id === 'world') return state.id;
  }
  return 'world';
}

export function leafTurnDegrees(t, reduced = false) {
  if (reduced) return 0;
  const p = Math.min(1, Math.max(0, t));
  if (p <= DOOR_STATES[0].to) return 0;
  const open = DOOR_STATES[1];
  const u = Math.min(1, (p - open.from) / (open.to - open.from));
  const s = u * u * (3 - 2 * u);
  return OPEN_DEG * s;
}

/** Hardware stays with the leaf, then fades across passage into the world. */
export function hardwareOpacity(t) {
  const p = Math.min(1, Math.max(0, t));
  const passage = DOOR_STATES[2];
  if (p <= passage.from) return 1;
  if (p >= passage.to) return 0;
  const u = (p - passage.from) / (passage.to - passage.from);
  const s = u * u * (3 - 2 * u);
  return 1 - s;
}
