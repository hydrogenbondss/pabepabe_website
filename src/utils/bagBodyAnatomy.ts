export interface BagBodyAnatomy {
  /** Vertical fraction (0..1) where the sculpted leather bag body begins below its handle or strap arch. */
  bodyTopFrac: number;
  /** Fraction of the image width occupied by the bag body, used by the proportion guide. */
  bodySpanFrac: number;
}

const BAG_BODY_ANATOMY: Record<string, BagBodyAnatomy> = {
  'fluet-boston': { bodyTopFrac: 0.62, bodySpanFrac: 0.5 },
  'flute-soft-bag': { bodyTopFrac: 0.61, bodySpanFrac: 0.74 },
  'furniture-print-net-bag': { bodyTopFrac: 0.53, bodySpanFrac: 0.77 },
  'horn-bag': { bodyTopFrac: 0.17, bodySpanFrac: 0.81 },
  'knob-bag-large': { bodyTopFrac: 0.49, bodySpanFrac: 0.69 },
  'knob-bag-small': { bodyTopFrac: 0.54, bodySpanFrac: 0.56 },
  'knob-mini': { bodyTopFrac: 0.29, bodySpanFrac: 0.87 },
  'knob-mini-fall26-winter-limited-edition': { bodyTopFrac: 0.25, bodySpanFrac: 0.74 },
  'knob-script-bag-long': { bodyTopFrac: 0.51, bodySpanFrac: 0.96 },
  'knob-script-bag-long-mini-winter-limited-edition': { bodyTopFrac: 0.61, bodySpanFrac: 0.48 },
  'knob-script-bag-mini': { bodyTopFrac: 0, bodySpanFrac: 0.96 },
  'knob-script-bag-small': { bodyTopFrac: 0.49, bodySpanFrac: 0.96 },
  'knob-script-large': { bodyTopFrac: 0.42, bodySpanFrac: 0.96 },
  'knob-tote': { bodyTopFrac: 0.5, bodySpanFrac: 0.8 },
  'lap-harp-bag-mini': { bodyTopFrac: 0.4, bodySpanFrac: 0.78 },
  'lyre-bag': { bodyTopFrac: 0.2, bodySpanFrac: 0.78 },
  'mini-kalimba': { bodyTopFrac: 0.23, bodySpanFrac: 0.92 },
  'muyu-aka-wooden-fish': { bodyTopFrac: 0.64, bodySpanFrac: 0.72 },
  'ninja-rainboot-phone-bag': { bodyTopFrac: 0.02, bodySpanFrac: 0.58 },
  'ocarina-bag': { bodyTopFrac: 0.39, bodySpanFrac: 0.95 },
  'on-off': { bodyTopFrac: 0.63, bodySpanFrac: 0.54 },
  'rainboot-earpod-mini-bag-exclusive-pink': { bodyTopFrac: 0.01, bodySpanFrac: 0.66 },
  'scenario-tote': { bodyTopFrac: 0.45, bodySpanFrac: 0.6 },
  'shaker-bag': { bodyTopFrac: 0.44, bodySpanFrac: 0.96 },
  'single-rainboot': { bodyTopFrac: 0.02, bodySpanFrac: 0.66 },
  'socket-bag': { bodyTopFrac: 0.02, bodySpanFrac: 0.96 },
  'socket-boston-large': { bodyTopFrac: 0.38, bodySpanFrac: 0.96 },
  'socket-boston-small': { bodyTopFrac: 0.31, bodySpanFrac: 0.96 },
};

export function getBagBodyAnatomy(handle: string): BagBodyAnatomy {
  return BAG_BODY_ANATOMY[handle] ?? { bodyTopFrac: 0.35, bodySpanFrac: 0.85 };
}
