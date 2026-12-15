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

/**
 * Exact physically supported carry methods verified across all 28 PabePabe catalog silhouettes.
 * First item represents the bag's primary intended wear style.
 */
const ALLOWED_CARRY_MODES_BY_HANDLE: Record<string, MannequinCarryPreset[]> = {
  // Crossbody + Shoulder + Hand (detachable strap or long adjustable cord + top grip/rings)
  'knob-bag-small': ['crossbody', 'shoulder', 'hand'],
  'knob-bag-large': ['crossbody', 'shoulder', 'hand'],
  'knob-mini': ['crossbody', 'shoulder', 'hand'],
  'knob-mini-fall26-winter-limited-edition': ['crossbody', 'shoulder', 'hand'],
  'lap-harp-bag-mini': ['crossbody', 'shoulder', 'hand'],
  'mini-kalimba': ['crossbody', 'shoulder', 'hand'],
  'socket-bag': ['crossbody', 'shoulder', 'hand'],
  'ninja-rainboot-phone-bag': ['crossbody', 'shoulder', 'hand'],
  'single-rainboot': ['crossbody', 'shoulder', 'hand'],
  'rainboot-earpod-mini-bag-exclusive-pink': ['crossbody', 'shoulder', 'hand'],

  // Shoulder + Hand only (tall fixed shoulder straps / baguette / carryall totes — no crossbody)
  'fluet-boston': ['shoulder', 'hand'],
  'flute-soft-bag': ['shoulder', 'hand'],
  'knob-script-bag-mini': ['shoulder', 'hand'],
  'knob-script-bag-long-mini-winter-limited-edition': ['shoulder', 'hand'],
  'knob-script-bag-long': ['shoulder', 'hand'],
  'knob-script-bag-small': ['shoulder', 'hand'],
  'knob-script-large': ['shoulder', 'hand'],
  'knob-tote': ['shoulder', 'hand'],
  'scenario-tote': ['shoulder', 'hand'],
  'furniture-print-net-bag': ['shoulder', 'hand'],
  'muyu-aka-wooden-fish': ['shoulder', 'hand'],
  'on-off': ['shoulder', 'hand'],

  // Hand carry only (sculpted rigid handles / instrument bodies — no shoulder or crossbody strap)
  'shaker-bag': ['hand'],
  'socket-boston-large': ['hand'],
  'socket-boston-small': ['hand'],
  'lyre-bag': ['hand'],
  'ocarina-bag': ['hand'],
  'horn-bag': ['hand'],
};

export function getAllowedCarryModes(handle: string): MannequinCarryPreset[] {
  return ALLOWED_CARRY_MODES_BY_HANDLE[handle] ?? ['shoulder', 'hand'];
}

export interface MannequinBagPosition {
  /** Horizontal offset as percentage across stage width (42 = mannequin centerline) */
  xPct: number;
  /** Optional responsive offset from mannequin centerline (left: 42%) in wall height units (cqh) */
  xOffsetCqh?: number;
  /** Bottom elevation in cm relative to the 200 cm studio elevation wall */
  bottomCm: number;
}

export function clampMannequinBagPosition(pos: MannequinBagPosition): MannequinBagPosition {
  const clamped: MannequinBagPosition = {
    xPct: Number(Math.max(12, Math.min(86, pos.xPct)).toFixed(1)),
    bottomCm: Number(Math.max(10, Math.min(138, pos.bottomCm)).toFixed(1)),
  };
  if (typeof pos.xOffsetCqh === 'number' && Number.isFinite(pos.xOffsetCqh)) {
    clamped.xOffsetCqh = Number(Math.max(-34, Math.min(44, pos.xOffsetCqh)).toFixed(1));
  }
  return clamped;
}

export function getMannequinCarryPresetPosition(
  preset: MannequinCarryPreset,
  statureCm: ReferenceStatureCm,
  bagHeightCm: number,
  bagWidthCm = 24
): MannequinBagPosition {
  const statureScale = statureCm / 170;

  if (preset === 'shoulder') {
    // Viewer's LEFT side features the straight hanging arm/shoulder; anchor strap loop near 136-140cm shoulder crown
    const xOffsetCqh = -(15.2 * statureScale + Math.min(4.2, bagWidthCm * 0.11));
    return clampMannequinBagPosition({
      xPct: Number((42 + xOffsetCqh * 0.52).toFixed(1)),
      xOffsetCqh,
      bottomCm: Math.max(24, statureCm * 0.56 - bagHeightCm * 0.55),
    });
  }

  if (preset === 'hand') {
    // Anchor handle grip at wrist level (~76-80 cm) alongside straight outer left thigh/knee, clear of leg
    const xOffsetCqh = -(16.8 * statureScale + Math.min(4.8, bagWidthCm * 0.12));
    return clampMannequinBagPosition({
      xPct: Number((42 + xOffsetCqh * 0.52).toFixed(1)),
      xOffsetCqh,
      bottomCm: Math.max(18, statureCm * 0.25 - bagHeightCm * 0.45),
    });
  }

  // Crossbody drapes onto front-left hipbone, cleanly clearing bent right forearm
  const xOffsetCqh = -6.8 * statureScale;
  return clampMannequinBagPosition({
    xPct: Number((42 + xOffsetCqh * 0.52).toFixed(1)),
    xOffsetCqh,
    bottomCm: Math.max(20, statureCm * 0.37 - bagHeightCm * 0.45),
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

export interface BagStrapDropSpecs {
  allowedCarries: MannequinCarryPreset[];
  handleDropCm: number | null;
  shoulderDropCm: number | null;
  crossbodyDropMinCm: number | null;
  crossbodyDropMaxCm: number | null;
  strapWidthCm: number;
  adjustabilityLabel: string;
  landingZoneByCarry: {
    crossbody: string | null;
    shoulder: string | null;
    hand: string;
  };
}

export function cmToInchesLabel(cm: number): string {
  return `${(cm / 2.54).toFixed(1)}"`;
}

export function getBagStrapDropSpecs(input: {
  handle: string;
  widthCm: number;
  heightCm: number;
  dimensions: string;
}): BagStrapDropSpecs {
  const { handle, widthCm, heightCm } = input;
  const allowedCarries = getAllowedCarryModes(handle);
  const supportsCrossbody = allowedCarries.includes('crossbody');
  const supportsShoulder = allowedCarries.includes('shoulder');

  const isMiniWearable = widthCm <= 19 && heightCm <= 21;
  const isTote = handle.includes('tote');
  const isBoston = handle.includes('boston');
  const isRainboot = handle.includes('rainboot');
  const isScript = handle.includes('script');

  let handleDropCm: number | null = null;
  if (handle === 'scenario-tote' || handle === 'furniture-print-net-bag') {
    handleDropCm = 25;
  } else if (isTote) {
    handleDropCm = 23;
  } else if (isScript) {
    handleDropCm = 24;
  } else if (handle === 'fluet-boston' || handle === 'flute-soft-bag') {
    handleDropCm = 27;
  } else if (isBoston) {
    handleDropCm = 10;
  } else if (handle === 'shaker-bag' || handle === 'horn-bag') {
    handleDropCm = 11;
  } else if (handle === 'lyre-bag' || handle === 'ocarina-bag') {
    handleDropCm = 9;
  } else if (handle === 'knob-mini' || handle === 'knob-mini-fall26-winter-limited-edition' || handle === 'lap-harp-bag-mini') {
    handleDropCm = 8;
  } else if (handle.includes('knob') && widthCm >= 26) {
    handleDropCm = 12;
  }

  let shoulderDropCm: number | null = supportsShoulder ? 26 : null;
  let crossbodyDropMinCm: number | null = supportsCrossbody ? 46 : null;
  let crossbodyDropMaxCm: number | null = supportsCrossbody ? 58 : null;
  let strapWidthCm = 2.0;
  let adjustabilityLabel = 'Adjustable brushed steel buckle leather strap';

  if (!supportsShoulder && !supportsCrossbody) {
    strapWidthCm = 1.6;
    adjustabilityLabel =
      handle === 'shaker-bag'
        ? 'Sculpted brushed stainless tubular handle (hand carry only)'
        : handle.startsWith('socket-boston')
        ? 'Twin structured tubular leather top handles (hand carry)'
        : 'Integrated architectural grip silhouette (hand carry only)';
  } else if (isMiniWearable) {
    if (supportsShoulder) shoulderDropCm = isRainboot ? 29 : 25;
    if (supportsCrossbody) {
      crossbodyDropMinCm = isRainboot ? 50 : 47;
      crossbodyDropMaxCm = isRainboot ? 60 : 57;
    }
    strapWidthCm = isRainboot ? 0.6 : 1.4;
    adjustabilityLabel = isRainboot
      ? 'Slender cord lanyard with dual eyelet clips'
      : 'Detachable notched leather strap with brushed clasp rings';
  } else if (handle === 'scenario-tote' || handle === 'furniture-print-net-bag') {
    shoulderDropCm = 25;
    strapWidthCm = 2.8;
    adjustabilityLabel = 'Fixed twin shoulder straps — tailored for shoulder or forearm carry';
  } else if (handle === 'fluet-boston' || handle === 'flute-soft-bag') {
    shoulderDropCm = 27;
    strapWidthCm = 1.6;
    adjustabilityLabel = 'Fixed tall tubular shoulder straps (shoulder or hand carry)';
  } else if (isScript || handle === 'knob-tote' || handle === 'on-off') {
    shoulderDropCm = 26;
    strapWidthCm = 1.8;
    adjustabilityLabel =
      handle === 'muyu-aka-wooden-fish'
        ? 'Fixed shoulder baguette strap with 5-notch buckle'
        : 'Fixed elongated twin shoulder straps (shoulder or hand carry)';
  } else if (handle === 'muyu-aka-wooden-fish') {
    shoulderDropCm = 22;
    strapWidthCm = 2.0;
    adjustabilityLabel = 'Adjustable underarm shoulder strap (shoulder or hand carry)';
  } else if (widthCm >= 35) {
    if (supportsShoulder) shoulderDropCm = 28;
    if (supportsCrossbody) {
      crossbodyDropMinCm = 44;
      crossbodyDropMaxCm = 55;
    }
    strapWidthCm = 2.6;
    adjustabilityLabel = 'Wide weight-distributing leather strap (crossbody, shoulder, or hand)';
  }

  return {
    allowedCarries,
    handleDropCm,
    shoulderDropCm,
    crossbodyDropMinCm,
    crossbodyDropMaxCm,
    strapWidthCm,
    adjustabilityLabel,
    landingZoneByCarry: {
      crossbody: supportsCrossbody
        ? isMiniWearable
          ? 'High waist to upper hip'
          : 'Natural hipbone'
        : null,
      shoulder: supportsShoulder
        ? isTote || isScript
          ? 'Mid torso beside waist'
          : 'Underarm to upper waist'
        : null,
      hand:
        handleDropCm && handleDropCm >= 22
          ? 'Beside outer leg at forearm height'
          : 'Hanging beside natural wrist at hip',
    },
  };
}

export interface VolumetricFitItem {
  id: string;
  label: string;
  volumeLiters: number;
  pctOfBag: number;
  fits: boolean;
  dimensionsLabel: string;
}

export interface VolumetricBenchmarkEntry {
  id: string;
  label: string;
  liters: number;
  isCurrent: boolean;
}

export interface BagVolumetricCapacity {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  exteriorCm3: number;
  usableCm3: number;
  usableLiters: number;
  shellEfficiency: number;
  volumeTierLabel: string;
  packableItems: VolumetricFitItem[];
  archiveBenchmarks: VolumetricBenchmarkEntry[];
}

export function computeBagVolumetricCapacity(input: {
  handle: string;
  name: string;
  widthCm: number;
  heightCm: number;
  dimensions: string;
}): BagVolumetricCapacity {
  const safeW = Math.max(6, input.widthCm);
  const safeH = Math.max(6, input.heightCm);
  const depthCm = parseDepthCm(input.dimensions, safeW);
  const exteriorCm3 = Math.round(safeW * safeH * depthCm);

  // Sculptural molded/instrument shells hold slightly less usable rectangular interior than soft totes
  const isSculptedShell =
    input.handle.includes('rainboot') ||
    input.handle === 'mini-kalimba' ||
    input.handle === 'muyu-aka-wooden-fish' ||
    input.handle === 'ocarina-bag' ||
    input.handle === 'horn-bag' ||
    input.handle === 'shaker-bag' ||
    input.handle === 'on-off';
  const isStructuredFlap = input.handle.includes('knob') || input.handle.includes('socket');
  const shellEfficiency = isSculptedShell ? 0.56 : isStructuredFlap ? 0.72 : 0.78;

  const usableCm3 = Math.round(exteriorCm3 * shellEfficiency);
  const usableLiters = Number((usableCm3 / 1000).toFixed(1));

  let volumeTierLabel = 'Everyday Compact (1.5 – 3.9 L)';
  if (usableLiters < 0.8) {
    volumeTierLabel = 'Micro Object (< 0.8 L)';
  } else if (usableLiters < 1.5) {
    volumeTierLabel = 'Mini / Evening (0.8 – 1.4 L)';
  } else if (usableLiters >= 6.5) {
    volumeTierLabel = 'Oversized Carryall (6.5+ L)';
  } else if (usableLiters >= 4.0) {
    volumeTierLabel = 'Full Workday (4.0 – 6.4 L)';
  }

  const maxSpan = Math.max(safeW, safeH);
  const minSpan = Math.min(safeW, safeH);

  const rawItems: {
    id: string;
    label: string;
    volumeLiters: number;
    fits: boolean;
    dimensionsLabel: string;
  }[] = [
    {
      id: 'phone',
      label: '6.7" Smartphone',
      volumeLiters: 0.16,
      fits: maxSpan >= 16 && minSpan >= 9 && depthCm >= 2.5,
      dimensionsLabel: '15.1 × 7.6 × 0.8 cm',
    },
    {
      id: 'wallet-keys',
      label: 'Cardholder & Keys',
      volumeLiters: 0.14,
      fits: maxSpan >= 10 && minSpan >= 7,
      dimensionsLabel: '10.5 × 7.5 × 1.8 cm',
    },
    {
      id: 'eyewear',
      label: 'Sunglasses Case',
      volumeLiters: 0.36,
      fits: maxSpan >= 17 && minSpan >= 8 && depthCm >= 5,
      dimensionsLabel: '16.5 × 6.8 × 4.2 cm',
    },
    {
      id: 'flask',
      label: '500 ml Flask',
      volumeLiters: 0.62,
      fits: maxSpan >= 21 && minSpan >= 12 && depthCm >= 7.5,
      dimensionsLabel: '21.0 × 7.0 × 7.0 cm',
    },
    {
      id: 'tablet11',
      label: '11" Tablet',
      volumeLiters: 0.85,
      fits: maxSpan >= 26 && minSpan >= 18 && depthCm >= 6,
      dimensionsLabel: '24.8 × 17.8 × 0.6 cm',
    },
    {
      id: 'laptop14',
      label: '14" Laptop',
      volumeLiters: 1.65,
      fits: maxSpan >= 35 && minSpan >= 24 && depthCm >= 7,
      dimensionsLabel: '31.3 × 22.1 × 1.6 cm',
    },
  ];

  const packableItems: VolumetricFitItem[] = rawItems.map((item) => ({
    ...item,
    pctOfBag:
      usableLiters > 0
        ? Math.min(100, Math.max(4, Math.round((item.volumeLiters / usableLiters) * 100)))
        : 100,
  }));

  const referenceBenchmarks: { id: string; label: string; liters: number }[] = [
    { id: 'rainboot-earpod-mini-bag-exclusive-pink', label: 'Rainboot Earpod Mini', liters: 0.3 },
    { id: 'knob-mini', label: 'KNOB mini', liters: 1.4 },
    { id: 'fluet-boston', label: 'Flute Boston', liters: 3.0 },
    { id: 'knob-bag-small', label: 'KNOB bag SMALL', liters: 4.8 },
    { id: 'knob-bag-large', label: 'KNOB bag LARGE', liters: 7.4 },
  ];

  const hasCurrentInBench = referenceBenchmarks.some((b) => b.id === input.handle);
  const archiveBenchmarks: VolumetricBenchmarkEntry[] = referenceBenchmarks.map((b) => ({
    id: b.id,
    label: b.id === input.handle ? `${b.label} (This Bag)` : b.label,
    liters: b.id === input.handle ? usableLiters : b.liters,
    isCurrent: b.id === input.handle,
  }));

  if (!hasCurrentInBench) {
    archiveBenchmarks.push({
      id: input.handle,
      label: `${input.name} (This Bag)`,
      liters: usableLiters,
      isCurrent: true,
    });
    archiveBenchmarks.sort((a, b) => a.liters - b.liters);
  }

  return {
    widthCm: safeW,
    heightCm: safeH,
    depthCm,
    exteriorCm3,
    usableCm3,
    usableLiters,
    shellEfficiency,
    volumeTierLabel,
    packableItems,
    archiveBenchmarks,
  };
}

export interface HouseSilhouetteSpec {
  handle: string;
  label: string;
  widthCm: number;
  heightCm: number;
  imageUrl: string;
  bodySpanFrac: number;
  isCurrent: boolean;
}

export function getPlainSizeCategory(widthCm: number, heightCm: number): string {
  const span = Math.max(widthCm, heightCm);
  if (span <= 14) return 'Micro Object';
  if (span <= 21) return 'Mini Size';
  if (span <= 28) return 'Compact Daily';
  if (span <= 36) return 'Everyday Size';
  return 'Carryall Size';
}

export function buildHouseSilhouetteShelf(input: {
  handle: string;
  name: string;
  widthCm: number;
  heightCm: number;
  currentImageUrl?: string;
}): HouseSilhouetteSpec[] {
  const anchors: {
    handle: string;
    label: string;
    widthCm: number;
    heightCm: number;
    imageUrl: string;
  }[] = [
    {
      handle: 'rainboot-earpod-mini-bag-exclusive-pink',
      label: 'Earpod Mini',
      widthCm: 9,
      heightCm: 10,
      imageUrl: '/catalog/rainboot-earpod-mini-bag-exclusive-pink-cutout.png',
    },
    {
      handle: 'knob-mini',
      label: 'KNOB mini',
      widthCm: 20,
      heightCm: 15,
      imageUrl: '/catalog/knob-mini-cutout.png',
    },
    {
      handle: 'fluet-boston',
      label: 'Flute Boston',
      widthCm: 24,
      heightCm: 18,
      imageUrl: '/catalog/fluet-boston-cutout.png',
    },
    {
      handle: 'knob-bag-small',
      label: 'KNOB SMALL',
      widthCm: 30,
      heightCm: 22,
      imageUrl: '/catalog/knob-bag-small-cutout.png',
    },
    {
      handle: 'knob-bag-large',
      label: 'KNOB LARGE',
      widthCm: 41,
      heightCm: 31,
      imageUrl: '/catalog/knob-bag-large-cutout.png',
    },
  ];

  const hasAnchor = anchors.some((a) => a.handle === input.handle);
  const shelf: HouseSilhouetteSpec[] = anchors.map((a) => ({
    ...a,
    widthCm: a.handle === input.handle ? input.widthCm : a.widthCm,
    heightCm: a.handle === input.handle ? input.heightCm : a.heightCm,
    imageUrl: a.handle === input.handle && input.currentImageUrl ? input.currentImageUrl : a.imageUrl,
    bodySpanFrac: CUTOUT_BODY_SPAN_FRAC[a.handle] ?? 0.9,
    isCurrent: a.handle === input.handle,
  }));

  if (!hasAnchor) {
    shelf.push({
      handle: input.handle,
      label: input.name,
      widthCm: input.widthCm,
      heightCm: input.heightCm,
      imageUrl: input.currentImageUrl || `/catalog/${input.handle}-cutout.png`,
      bodySpanFrac: CUTOUT_BODY_SPAN_FRAC[input.handle] ?? 0.9,
      isCurrent: true,
    });
    shelf.sort((a, b) => a.widthCm * a.heightCm - b.widthCm * b.heightCm);
  }

  return shelf;
}

export interface CubicBezierPts {
  sx: number;
  sy: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  ex: number;
  ey: number;
}

export interface CarrySchematicPose {
  carry: MannequinCarryPreset;
  shoulderDatumY: number;
  waistDatumY: number;
  hipDatumY: number;
  thighDatumY: number;
  mannequinLeftPx: number;
  mannequinTopPx: number;
  mannequinWidthPx: number;
  mannequinHeightPx: number;
  wristX: number;
  wristY: number;
  elbowX: number;
  elbowY: number;
  originX: number;
  originY: number;
  bagCenterX: number;
  bagY: number;
  bagGlyphW: number;
  bagGlyphH: number;
  bagRotateDeg: number;
  caliperTopY: number;
  caliperBotY: number;
  dropCm: number;
  strandA: CubicBezierPts;
  strandB: CubicBezierPts;
}

export function easeOutCubic(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - u, 3);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpBezier(a: CubicBezierPts, b: CubicBezierPts, t: number): CubicBezierPts {
  return {
    sx: lerpNum(a.sx, b.sx, t),
    sy: lerpNum(a.sy, b.sy, t),
    c1x: lerpNum(a.c1x, b.c1x, t),
    c1y: lerpNum(a.c1y, b.c1y, t),
    c2x: lerpNum(a.c2x, b.c2x, t),
    c2y: lerpNum(a.c2y, b.c2y, t),
    ex: lerpNum(a.ex, b.ex, t),
    ey: lerpNum(a.ey, b.ey, t),
  };
}

export function formatCubicBezierPath(pts: CubicBezierPts): string {
  return `M ${pts.sx.toFixed(2)} ${pts.sy.toFixed(2)} C ${pts.c1x.toFixed(2)} ${pts.c1y.toFixed(2)}, ${pts.c2x.toFixed(2)} ${pts.c2y.toFixed(2)}, ${pts.ex.toFixed(2)} ${pts.ey.toFixed(2)}`;
}

export const STRAP_SCHEMATIC_VIEWBOX = { width: 320, height: 280, pxPerCm: 2.35 } as const;

export function computeCarrySchematicPose(input: {
  carry: MannequinCarryPreset;
  statureCm: ReferenceStatureCm;
  widthCm: number;
  heightCm: number;
  strapDrops: BagStrapDropSpecs;
}): CarrySchematicPose {
  const { carry, statureCm, widthCm, heightCm, strapDrops } = input;
  const pxPerCm = STRAP_SCHEMATIC_VIEWBOX.pxPerCm;
  const diagramMaxY = STRAP_SCHEMATIC_VIEWBOX.height - 16;

  // Sculptural 3D mannequin (/media/mannequin-3d.png, 374 x 1200) positioned cleanly beside left margin labels & right caliper
  const mannequinTopPx = 6;
  const mannequinHeightPx = Number((statureCm * pxPerCm).toFixed(2));
  const mannequinWidthPx = Number((mannequinHeightPx * (374 / 1200)).toFixed(2));
  const mannequinLeftPx = 104;

  // Exact anatomical landmarks mapped onto mannequin-3d.png silhouette percentages
  const shoulderDatumY = Number((mannequinTopPx + mannequinHeightPx * 0.172).toFixed(1));
  const waistDatumY = Number((mannequinTopPx + mannequinHeightPx * 0.34).toFixed(1));
  const hipDatumY = Number((mannequinTopPx + mannequinHeightPx * 0.46).toFixed(1));
  const thighDatumY = Number(
    Math.min(diagramMaxY - 4, mannequinTopPx + mannequinHeightPx * 0.615).toFixed(1)
  );

  const dropCm =
    carry === 'crossbody' &&
    strapDrops.crossbodyDropMinCm !== null &&
    strapDrops.crossbodyDropMaxCm !== null
      ? Math.round((strapDrops.crossbodyDropMinCm + strapDrops.crossbodyDropMaxCm) / 2)
      : carry === 'shoulder' && strapDrops.shoulderDropCm !== null
      ? strapDrops.shoulderDropCm
      : strapDrops.handleDropCm ?? strapDrops.shoulderDropCm ?? 12;

  // Hanging left wrist & shoulder crown on viewer's left side of the 3D mannequin
  const wristX = Number((mannequinLeftPx + mannequinWidthPx * 0.045).toFixed(1));
  const wristY = Number((mannequinTopPx + mannequinHeightPx * 0.472).toFixed(1));
  const elbowX = Number((mannequinLeftPx + mannequinWidthPx * 0.068).toFixed(1));
  const elbowY = Number((mannequinTopPx + mannequinHeightPx * 0.315).toFixed(1));

  // True 1:1 bag body size at 2.35 px/cm
  const bagGlyphW = Number(Math.max(18, widthCm * pxPerCm).toFixed(1));
  const bagGlyphH = Number(Math.max(16, heightCm * pxPerCm).toFixed(1));

  const rawBagY =
    carry === 'hand'
      ? Math.round(wristY + dropCm * pxPerCm)
      : Math.round(shoulderDatumY + dropCm * pxPerCm);
  const bagY = Math.min(diagramMaxY - Math.min(48, bagGlyphH * 0.85), rawBagY);

  if (carry === 'crossbody') {
    // Strap sweeps diagonally from right trapezius collarbone down across chest to front-left hip
    const originX = Number((mannequinLeftPx + mannequinWidthPx * 0.56).toFixed(1));
    const originY = Number((shoulderDatumY - 1).toFixed(1));
    const bagCenterX = Number((mannequinLeftPx + mannequinWidthPx * 0.21).toFixed(1));
    const midY = originY + (bagY - originY) * 0.54;
    const attachSpread = Math.min(12, bagGlyphW * 0.32);

    return {
      carry,
      shoulderDatumY,
      waistDatumY,
      hipDatumY,
      thighDatumY,
      mannequinLeftPx,
      mannequinTopPx,
      mannequinWidthPx,
      mannequinHeightPx,
      wristX,
      wristY,
      elbowX,
      elbowY,
      originX,
      originY,
      bagCenterX,
      bagY,
      bagGlyphW,
      bagGlyphH,
      bagRotateDeg: 1.8,
      caliperTopY: shoulderDatumY,
      caliperBotY: bagY,
      dropCm,
      strandA: {
        sx: originX - 2,
        sy: originY,
        c1x: originX - 18,
        c1y: originY + (bagY - originY) * 0.34,
        c2x: bagCenterX - attachSpread + 12,
        c2y: midY + 10,
        ex: bagCenterX - attachSpread,
        ey: bagY,
      },
      strandB: {
        sx: originX + 1.5,
        sy: originY + 1,
        c1x: originX - 13,
        c1y: originY + (bagY - originY) * 0.3,
        c2x: bagCenterX + attachSpread + 8,
        c2y: midY + 4,
        ex: bagCenterX + attachSpread,
        ey: bagY,
      },
    };
  }

  if (carry === 'shoulder') {
    // Strap rests cleanly over left shoulder seam and drops beside waist / left hip
    const originX = Number((mannequinLeftPx + mannequinWidthPx * 0.165).toFixed(1));
    const originY = shoulderDatumY;
    const bagCenterX = Number((mannequinLeftPx + mannequinWidthPx * 0.055).toFixed(1));
    const midY = (originY + bagY) * 0.5;
    const spread = Math.min(11, bagGlyphW * 0.24);

    return {
      carry,
      shoulderDatumY,
      waistDatumY,
      hipDatumY,
      thighDatumY,
      mannequinLeftPx,
      mannequinTopPx,
      mannequinWidthPx,
      mannequinHeightPx,
      wristX,
      wristY,
      elbowX,
      elbowY,
      originX,
      originY,
      bagCenterX,
      bagY,
      bagGlyphW,
      bagGlyphH,
      bagRotateDeg: -0.8,
      caliperTopY: shoulderDatumY,
      caliperBotY: bagY,
      dropCm,
      strandA: {
        sx: originX - 3,
        sy: originY,
        c1x: originX - 7,
        c1y: originY + (midY - originY) * 0.85,
        c2x: bagCenterX - spread + 2,
        c2y: midY + (bagY - midY) * 0.45,
        ex: bagCenterX - spread,
        ey: bagY,
      },
      strandB: {
        sx: originX + 3,
        sy: originY,
        c1x: originX - 1,
        c1y: originY + (midY - originY) * 0.85,
        c2x: bagCenterX + spread - 2,
        c2y: midY + (bagY - midY) * 0.45,
        ex: bagCenterX + spread,
        ey: bagY,
      },
    };
  }

  // Hand carry hangs neatly from the left wrist / fingers beside the outer thigh
  const bagCenterX = Number((wristX - 4).toFixed(1));
  const originX = wristX;
  const originY = wristY;
  const spread = Math.min(9, bagGlyphW * 0.22);

  return {
    carry: 'hand',
    shoulderDatumY,
    waistDatumY,
    hipDatumY,
    thighDatumY,
    mannequinLeftPx,
    mannequinTopPx,
    mannequinWidthPx,
    mannequinHeightPx,
    wristX,
    wristY,
    elbowX,
    elbowY,
    originX,
    originY,
    bagCenterX,
    bagY,
    bagGlyphW,
    bagGlyphH,
    bagRotateDeg: -1.4,
    caliperTopY: wristY,
    caliperBotY: bagY,
    dropCm,
    strandA: {
      sx: originX,
      sy: originY,
      c1x: originX - spread * 0.85,
      c1y: originY + Math.max(6, (bagY - originY) * 0.25),
      c2x: bagCenterX - spread,
      c2y: bagY - Math.max(4, (bagY - originY) * 0.22),
      ex: bagCenterX - spread,
      ey: bagY,
    },
    strandB: {
      sx: originX,
      sy: originY,
      c1x: originX + spread * 0.85,
      c1y: originY + Math.max(6, (bagY - originY) * 0.25),
      c2x: bagCenterX + spread,
      c2y: bagY - Math.max(4, (bagY - originY) * 0.22),
      ex: bagCenterX + spread,
      ey: bagY,
    },
  };
}

export function interpolateCarrySchematic(
  from: CarrySchematicPose,
  to: CarrySchematicPose,
  rawProgress: number
): CarrySchematicPose {
  const t = easeOutCubic(rawProgress);
  if (t <= 0) return from;
  if (t >= 1) return to;

  return {
    carry: t >= 0.5 ? to.carry : from.carry,
    shoulderDatumY: lerpNum(from.shoulderDatumY, to.shoulderDatumY, t),
    waistDatumY: lerpNum(from.waistDatumY, to.waistDatumY, t),
    hipDatumY: lerpNum(from.hipDatumY, to.hipDatumY, t),
    thighDatumY: lerpNum(from.thighDatumY, to.thighDatumY, t),
    mannequinLeftPx: lerpNum(from.mannequinLeftPx, to.mannequinLeftPx, t),
    mannequinTopPx: lerpNum(from.mannequinTopPx, to.mannequinTopPx, t),
    mannequinWidthPx: lerpNum(from.mannequinWidthPx, to.mannequinWidthPx, t),
    mannequinHeightPx: lerpNum(from.mannequinHeightPx, to.mannequinHeightPx, t),
    wristX: lerpNum(from.wristX, to.wristX, t),
    wristY: lerpNum(from.wristY, to.wristY, t),
    elbowX: lerpNum(from.elbowX, to.elbowX, t),
    elbowY: lerpNum(from.elbowY, to.elbowY, t),
    originX: lerpNum(from.originX, to.originX, t),
    originY: lerpNum(from.originY, to.originY, t),
    bagCenterX: lerpNum(from.bagCenterX, to.bagCenterX, t),
    bagY: lerpNum(from.bagY, to.bagY, t),
    bagGlyphW: lerpNum(from.bagGlyphW, to.bagGlyphW, t),
    bagGlyphH: lerpNum(from.bagGlyphH, to.bagGlyphH, t),
    bagRotateDeg: lerpNum(from.bagRotateDeg, to.bagRotateDeg, t),
    caliperTopY: lerpNum(from.caliperTopY, to.caliperTopY, t),
    caliperBotY: lerpNum(from.caliperBotY, to.caliperBotY, t),
    dropCm: Math.round(lerpNum(from.dropCm, to.dropCm, t)),
    strandA: lerpBezier(from.strandA, to.strandA, t),
    strandB: lerpBezier(from.strandB, to.strandB, t),
  };
}





