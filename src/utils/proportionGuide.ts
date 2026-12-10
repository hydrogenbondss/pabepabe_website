export type ReferenceStatureCm = 160 | 170 | 182;

export interface ProportionScaleMetrics {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  silhouetteLabel: 'Mini / Wearable Object' | 'Daily Compact' | 'Sculptural Carryall';
  bagHeightPctOfPlate: number;
  bagWidthPctOfPlate: number;
  bodySpanFrac: number;
  calibratedImageWidthPctOfPlate: number;
  figureHeightPctOfPlate: number;
  widthVsTorsoRatio: number;
  plateHeightCm: number;
  essentialsFit: {
    phone: boolean;
    tablet11: boolean;
    laptop14: boolean;
  };
}

/**
 * Ratio of each silhouette's main leather bag body width to total PNG canvas width
 * (accounts for loose dangling strap tails or flared handles so the bag body renders at exact 1:1 cm width).
 */
const CUTOUT_BODY_SPAN_FRAC: Record<string, number> = {
  'fluet-boston': 0.5,
  'flute-soft-bag': 0.74,
  'furniture-print-net-bag': 0.77,
  'horn-bag': 0.81,
  'knob-bag-large': 0.69,
  'knob-bag-small': 0.56,
  'knob-mini': 0.87,
  'knob-mini-fall26-winter-limited-edition': 0.74,
  'knob-script-bag-long': 0.96,
  'knob-script-bag-long-mini-winter-limited-edition': 0.48,
  'knob-script-bag-mini': 0.96,
  'knob-script-bag-small': 0.96,
  'knob-script-large': 0.96,
  'knob-tote': 0.8,
  'lap-harp-bag-mini': 0.78,
  'lyre-bag': 0.78,
  'mini-kalimba': 0.92,
  'muyu-aka-wooden-fish': 0.72,
  'ninja-rainboot-phone-bag': 0.58,
  'ocarina-bag': 0.95,
  'on-off': 0.54,
  'rainboot-earpod-mini-bag-exclusive-pink': 0.66,
  'scenario-tote': 0.6,
  'shaker-bag': 0.96,
  'single-rainboot': 0.66,
  'socket-bag': 0.96,
  'socket-boston-large': 0.96,
  'socket-boston-small': 0.96,
};

export function parseDepthCm(dimensions: string, fallbackWidthCm: number): number {
  const nums = dimensions
    .replace(/×/g, 'x')
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
  if (!nums || nums.length < 3) {
    return Math.max(4, Math.round(fallbackWidthCm * 0.35));
  }
  return Math.min(...nums);
}

export function computeProportionScaleMetrics(input: {
  handle?: string;
  widthCm: number;
  heightCm: number;
  dimensions: string;
  statureCm: ReferenceStatureCm;
}): ProportionScaleMetrics {
  const safeWidth = Math.max(6, input.widthCm);
  const safeHeight = Math.max(6, input.heightCm);
  const depthCm = parseDepthCm(input.dimensions, safeWidth);

  // Reference architectural plate represents a strict 200 cm tall studio elevation wall (1 cm = 0.5% of plate height)
  const plateHeightCm = 200;
  const figureHeightPctOfPlate = Number(
    ((input.statureCm / plateHeightCm) * 100).toFixed(2)
  );
  const bagHeightPctOfPlate = Number(
    ((safeHeight / plateHeightCm) * 100).toFixed(2)
  );
  const bagWidthPctOfPlate = Number(
    ((safeWidth / plateHeightCm) * 100).toFixed(2)
  );
  const bodySpanFrac =
    (input.handle && CUTOUT_BODY_SPAN_FRAC[input.handle]) || 0.92;
  const calibratedImageWidthPctOfPlate = Number(
    (bagWidthPctOfPlate / bodySpanFrac).toFixed(2)
  );

  // Approximate shoulder span is ~23.5% of human stature
  const shoulderSpanCm = input.statureCm * 0.235;
  const widthVsTorsoRatio = Number((safeWidth / shoulderSpanCm).toFixed(2));

  let silhouetteLabel: ProportionScaleMetrics['silhouetteLabel'] = 'Daily Compact';
  if (safeWidth <= 19 && safeHeight <= 21) {
    silhouetteLabel = 'Mini / Wearable Object';
  } else if (safeWidth >= 35 || safeHeight >= 34) {
    silhouetteLabel = 'Sculptural Carryall';
  }

  const maxSpan = Math.max(safeWidth, safeHeight);
  const minSpan = Math.min(safeWidth, safeHeight);

  return {
    widthCm: safeWidth,
    heightCm: safeHeight,
    depthCm,
    silhouetteLabel,
    bagHeightPctOfPlate,
    bagWidthPctOfPlate,
    bodySpanFrac,
    calibratedImageWidthPctOfPlate,
    figureHeightPctOfPlate,
    widthVsTorsoRatio,
    plateHeightCm,
    essentialsFit: {
      phone: maxSpan >= 16 && minSpan >= 10,
      tablet11: maxSpan >= 26 && minSpan >= 18,
      laptop14: maxSpan >= 35 && minSpan >= 24,
    },
  };
}

export type MannequinCarryPreset = 'crossbody' | 'shoulder' | 'hand';

export interface MannequinBagPosition {
  /** Horizontal offset as percentage across stage width (50 = stage center, ~38–44 = mannequin body) */
  xPct: number;
  /** Bottom elevation in cm relative to the 200 cm studio elevation wall */
  bottomCm: number;
}

export function clampMannequinBagPosition(pos: MannequinBagPosition): MannequinBagPosition {
  return {
    xPct: Number(Math.max(18, Math.min(82, pos.xPct)).toFixed(1)),
    bottomCm: Number(Math.max(12, Math.min(138, pos.bottomCm)).toFixed(1)),
  };
}

export function getMannequinCarryPresetPosition(
  preset: MannequinCarryPreset,
  statureCm: ReferenceStatureCm,
  bagHeightCm: number
): MannequinBagPosition {
  const hipCm = statureCm * 0.42;
  if (preset === 'shoulder') {
    return clampMannequinBagPosition({
      xPct: 48,
      bottomCm: hipCm + 18 - bagHeightCm * 0.2,
    });
  }
  if (preset === 'hand') {
    return clampMannequinBagPosition({
      xPct: 37,
      bottomCm: statureCm * 0.25,
    });
  }
  return clampMannequinBagPosition({
    xPct: 45,
    bottomCm: hipCm - bagHeightCm * 0.15,
  });
}

export interface ContainedImageBox {
  widthPx: number;
  heightPx: number;
  relXFrac: number;
  relYFrac: number;
}

/**
 * Computes exact rendered image dimensions and normalized coordinates inside an object-contain box
 * so magnification loupes map 1:1 over non-square photography without aspect distortion.
 */
export function computeContainedImageBox(input: {
  containerWidth: number;
  containerHeight: number;
  naturalWidth: number;
  naturalHeight: number;
  clientOffsetX: number;
  clientOffsetY: number;
}): ContainedImageBox {
  const cw = Math.max(1, input.containerWidth);
  const ch = Math.max(1, input.containerHeight);
  const nw = Math.max(1, input.naturalWidth);
  const nh = Math.max(1, input.naturalHeight);

  const containerAspect = cw / ch;
  const imgAspect = nw / nh;

  let widthPx = cw;
  let heightPx = ch;
  if (imgAspect > containerAspect) {
    heightPx = cw / imgAspect;
  } else {
    widthPx = ch * imgAspect;
  }

  const offsetX = (cw - widthPx) * 0.5;
  const offsetY = (ch - heightPx) * 0.5;

  const relXFrac = Math.max(0, Math.min(1, (input.clientOffsetX - offsetX) / Math.max(1, widthPx)));
  const relYFrac = Math.max(0, Math.min(1, (input.clientOffsetY - offsetY) / Math.max(1, heightPx)));

  return {
    widthPx,
    heightPx,
    relXFrac,
    relYFrac,
  };
}

export type EssentialItemId = 'phone' | 'tablet11' | 'laptop14';

export interface EssentialItemSpec {
  id: EssentialItemId;
  label: string;
  widthCm: number;
  heightCm: number;
  dimensionsLabel: string;
}

export const DAILY_ESSENTIAL_SPECS: Record<EssentialItemId, EssentialItemSpec> = {
  phone: {
    id: 'phone',
    label: 'Phone',
    widthCm: 7.6,
    heightCm: 15.1,
    dimensionsLabel: '7.6 × 15.1 cm',
  },
  tablet11: {
    id: 'tablet11',
    label: '11" Tablet',
    widthCm: 17.8,
    heightCm: 24.8,
    dimensionsLabel: '17.8 × 24.8 cm',
  },
  laptop14: {
    id: 'laptop14',
    label: '14" Laptop',
    widthCm: 31.3,
    heightCm: 22.1,
    dimensionsLabel: '31.3 × 22.1 cm',
  },
};

export function computeEssentialPlatePct(id: EssentialItemId, plateHeightCm = 200): {
  widthPctOfPlate: number;
  heightPctOfPlate: number;
} {
  const spec = DAILY_ESSENTIAL_SPECS[id];
  return {
    widthPctOfPlate: Number(((spec.widthCm / plateHeightCm) * 100).toFixed(2)),
    heightPctOfPlate: Number(((spec.heightCm / plateHeightCm) * 100).toFixed(2)),
  };
}


