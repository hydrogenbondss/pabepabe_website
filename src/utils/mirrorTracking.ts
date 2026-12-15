export type CarryStyle = 'crossbody' | 'shoulder' | 'hand';
export type CarrySide = 'left' | 'right';
export type LightingMoodId = 'daylight' | 'warm' | 'gallery' | 'dusk';

export interface LightingMoodSpec {
  id: LightingMoodId;
  label: string;
  mirrorFilterCss: string;
  bagFilterCss: string;
  overlayGradient: string;
  rimHighlight: string;
  promptHint: string;
}

export const LIGHTING_MOODS: Record<LightingMoodId, LightingMoodSpec> = {
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    mirrorFilterCss: 'brightness(1.01) contrast(1)',
    bagFilterCss: 'brightness(1.01) contrast(0.99)',
    overlayGradient:
      'radial-gradient(ellipse at 52% 16%, rgba(255, 255, 255, 0.12) 0%, transparent 66%)',
    rimHighlight: 'rgba(255, 255, 255, 0.14)',
    promptHint: 'soft balanced boutique daylight matching the wearer’s natural scene lighting',
  },
  warm: {
    id: 'warm',
    label: 'Warm',
    mirrorFilterCss: 'brightness(1.02) saturate(1.05) sepia(0.08)',
    bagFilterCss: 'brightness(1.02) saturate(1.05) sepia(0.1)',
    overlayGradient:
      'radial-gradient(circle at 80% 18%, rgba(255, 218, 170, 0.22) 0%, rgba(255, 236, 209, 0.05) 44%, transparent 72%)',
    rimHighlight: 'rgba(255, 226, 186, 0.22)',
    promptHint: 'gentle warm late-afternoon sunlight glancing from the upper right',
  },
  gallery: {
    id: 'gallery',
    label: 'Gallery',
    mirrorFilterCss: 'brightness(0.99) contrast(1.05) saturate(0.95)',
    bagFilterCss: 'brightness(0.98) contrast(1.06) saturate(0.95)',
    overlayGradient:
      'radial-gradient(ellipse at 50% 10%, rgba(255, 255, 255, 0.18) 0%, transparent 52%, rgba(17, 17, 17, 0.12) 92%)',
    rimHighlight: 'rgba(242, 245, 250, 0.18)',
    promptHint: 'overhead architectural gallery spotlighting with crisp clean contrast',
  },
  dusk: {
    id: 'dusk',
    label: 'Dusk',
    mirrorFilterCss: 'brightness(0.92) contrast(1.06) saturate(0.92)',
    bagFilterCss: 'brightness(0.89) contrast(1.06) saturate(0.9)',
    overlayGradient:
      'radial-gradient(circle at 22% 24%, rgba(196, 208, 228, 0.14) 0%, rgba(18, 20, 26, 0.24) 76%)',
    rimHighlight: 'rgba(186, 200, 224, 0.16)',
    promptHint: 'quiet low-key evening ambiance with soft directional key light',
  },
};

export interface BagMirrorAnatomy {
  /** Vertical fraction (0..1) where the sculpted leather bag body begins below top handle/strap arch */
  bodyTopFrac: number;
  /** Fraction of PNG width occupied by the leather bag body for true 1:1 scale relative to shoulder span */
  bodySpanFrac: number;
}

const BAG_MIRROR_ANATOMY: Record<string, BagMirrorAnatomy> = {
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
  'knob-script-bag-mini': { bodyTopFrac: 0.0, bodySpanFrac: 0.96 },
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

export function getBagMirrorAnatomy(handle: string): BagMirrorAnatomy {
  return BAG_MIRROR_ANATOMY[handle] ?? { bodyTopFrac: 0.35, bodySpanFrac: 0.85 };
}

/**
 * Picks the most natural default mirror carry posture for webcam/portrait distance:
 * crossbody first (straps frame naturally across chest/shoulders), then shoulder, then hand.
 */
export function getDefaultMirrorCarryStyle(
  handle: string,
  allowed: readonly CarryStyle[]
): CarryStyle {
  if (allowed.includes('crossbody')) {
    return 'crossbody';
  }
  if (allowed.includes('shoulder')) {
    return 'shoulder';
  }
  const anatomy = getBagMirrorAnatomy(handle);
  if (anatomy.bodyTopFrac <= 0.37 && allowed.includes('hand')) {
    return 'hand';
  }
  return allowed[0] ?? 'hand';
}

export interface PoseLandmarkPoint {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

export type MirrorTrackingQuality = 'full-pose' | 'upper-frame' | 'standby';

export interface MirrorFitAdjustment {
  /** Left/right manual fine shift in stage % (-12 to +12) */
  shiftXPct: number;
  /** Up/down manual fine shift in stage % (-10 to +10) */
  shiftYPct: number;
  /** Manual scale multiplier (0.85 to 1.15, default 1.0) */
  scaleMult: number;
}

export const DEFAULT_MIRROR_FIT_ADJUSTMENT: MirrorFitAdjustment = {
  shiftXPct: 0,
  shiftYPct: 0,
  scaleMult: 1,
};

export interface ShoulderAnchorState {
  shoulderXPct: number;
  shoulderYPct: number;
  anchorXPct: number;
  anchorYPct: number;
  strapCtrlXPct: number;
  strapCtrlYPct: number;
  farShoulderXPct: number;
  farShoulderYPct: number;
  activeShoulderXPct: number;
  activeShoulderYPct: number;
  torsoMidXPct: number;
  hipMidXPct: number;
  hipMidYPct: number;
  sternumYPct: number;
  chinCeilingYPct: number;
  shoulderSpanPct: number;
  bagWidthPct: number;
  rollDeg: number;
  yawDeg: number;
  pitchDeg: number;
  pendulumVelX: number;
  shouldersInFrame: boolean;
  hipVisible: boolean;
  wristDetected: boolean;
  trackingQuality: MirrorTrackingQuality;
  bagRevealAlpha: number;
  neckXPct: number;
  neckYPct: number;
  elbowXPct: number;
  elbowYPct: number;
  wristXPct: number;
  wristYPct: number;
  armInFrontConfidence: number;
  handGripConfidence: number;
  deadbandLocked?: boolean;
}

export interface AmbientLightSample {
  luma: number; // 0 - 255
  warmth: number; // -40 (cool) to +40 (warm)
  lightDirX?: number; // -1 (room light on left) to +1 (room light on right)
  lightDirY?: number; // -1 (above) to +1 (below)
  blackFloor?: number; // 0 - 80 sensor shadow floor
  whiteCeiling?: number; // 150 - 255 highlight ceiling
  rgbAvg?: [number, number, number];
}

export interface RoomLightResponse {
  keyPos: [number, number, number];
  keyColorHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  envIntensity: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  compositeFilterCss: string;
}

export interface BagBodyBoundsResult {
  bodyX0Frac: number;
  bodyX1Frac: number;
  bodyCenterXFrac: number;
  bodySpanFrac: number;
  pouchTopYFrac: number;
  pouchBottomYFrac: number;
  hasHorizontalFlatStraps: boolean;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Pure image-profile analyzer that separates the dense structural leather bag body from
 * flat-lay horizontal table straps (e.g. KNOB bag SMALL studio cutout) or tall strap arches.
 */
export function computeBagBodyBoundsFromProfile(input: {
  lowerColCoverage: number[];
  midRowCoverage: number[];
  defaultBodyTopFrac?: number;
  defaultBodySpanFrac?: number;
}): BagBodyBoundsResult {
  const cols = input.lowerColCoverage;
  const rows = input.midRowCoverage;
  const wCount = Math.max(1, cols.length);
  const hCount = Math.max(1, rows.length);

  let bestStart = -1;
  let bestEnd = -1;
  let curStart = -1;
  let gapAllowance = 0;

  for (let x = 0; x < wCount; x += 1) {
    if (cols[x] >= 0.36) {
      if (curStart < 0) curStart = x;
      gapAllowance = 2;
    } else if (curStart >= 0) {
      if (gapAllowance > 0) {
        gapAllowance -= 1;
      } else {
        const end = x - 3;
        if (end - curStart > bestEnd - bestStart) {
          bestStart = curStart;
          bestEnd = end;
        }
        curStart = -1;
      }
    }
  }
  if (curStart >= 0) {
    const end = wCount - 1;
    if (end - curStart > bestEnd - bestStart) {
      bestStart = curStart;
      bestEnd = end;
    }
  }

  let bodyX0Frac = bestStart >= 0 ? clamp(bestStart / wCount, 0, 0.7) : 0.04;
  let bodyX1Frac = bestEnd > bestStart ? clamp((bestEnd + 1) / wCount, bodyX0Frac + 0.2, 1) : 0.96;

  const measuredSpan = bodyX1Frac - bodyX0Frac;
  if (measuredSpan < 0.28) {
    const fallbackSpan = clamp(input.defaultBodySpanFrac ?? 0.85, 0.45, 0.98);
    bodyX0Frac = (1 - fallbackSpan) * 0.5;
    bodyX1Frac = 1 - bodyX0Frac;
  }

  const spanRatio = Math.max(0.25, bodyX1Frac - bodyX0Frac);
  const bodyRowThreshold = Math.min(0.68, spanRatio * 0.62);
  let pouchTopIdx = -1;
  let pouchBotIdx = -1;
  for (let y = 0; y < hCount; y += 1) {
    if (rows[y] >= bodyRowThreshold) {
      if (pouchTopIdx < 0) pouchTopIdx = y;
      pouchBotIdx = y;
    }
  }

  const pouchTopYFrac =
    pouchTopIdx >= 0
      ? clamp(pouchTopIdx / hCount, 0.02, 0.72)
      : clamp(input.defaultBodyTopFrac ?? 0.35, 0.02, 0.72);
  const pouchBottomYFrac =
    pouchBotIdx > pouchTopIdx ? clamp((pouchBotIdx + 1) / hCount, pouchTopYFrac + 0.2, 1) : 0.98;

  const hasHorizontalFlatStraps = bodyX0Frac > 0.14 || 1 - bodyX1Frac > 0.14;

  return {
    bodyX0Frac,
    bodyX1Frac,
    bodyCenterXFrac: (bodyX0Frac + bodyX1Frac) * 0.5,
    bodySpanFrac: Math.max(0.28, bodyX1Frac - bodyX0Frac),
    pouchTopYFrac,
    pouchBottomYFrac,
    hasHorizontalFlatStraps,
  };
}

export function createInitialShoulderAnchor(
  bagWidthCm: number,
  carryStyle: CarryStyle,
  carrySide: CarrySide
): ShoulderAnchorState {
  const baseWidthPct = clamp((bagWidthCm / 38) * 28, 12, 34);
  const sideSign = carrySide === 'right' ? 1 : -1;
  const shoulderXPct = carrySide === 'right' ? 62 : 38;
  const farShoulderXPct = carrySide === 'right' ? 38 : 62;
  const shoulderYPct = 34;
  const anchorXPct =
    carryStyle === 'crossbody'
      ? 50 + sideSign * 11
      : carryStyle === 'shoulder'
      ? shoulderXPct - sideSign * 2.5
      : shoulderXPct + sideSign * 5;
  const anchorYPct =
    carryStyle === 'crossbody' ? 68 : carryStyle === 'shoulder' ? 34 : 62;

  return {
    shoulderXPct,
    shoulderYPct,
    anchorXPct,
    anchorYPct,
    strapCtrlXPct: (farShoulderXPct + anchorXPct) * 0.5,
    strapCtrlYPct: (shoulderYPct + anchorYPct) * 0.5,
    farShoulderXPct,
    farShoulderYPct: shoulderYPct,
    activeShoulderXPct: shoulderXPct,
    activeShoulderYPct: shoulderYPct,
    torsoMidXPct: 50,
    hipMidXPct: 50,
    hipMidYPct: 66,
    sternumYPct: 44,
    chinCeilingYPct: 28,
    shoulderSpanPct: 24,
    bagWidthPct: baseWidthPct,
    rollDeg: carryStyle === 'crossbody' ? sideSign * -2.5 : 0,
    yawDeg: 0,
    pitchDeg: 0,
    pendulumVelX: 0,
    shouldersInFrame: false,
    hipVisible: false,
    wristDetected: false,
    trackingQuality: 'standby',
    bagRevealAlpha: 0,
    neckXPct: 50,
    neckYPct: 28,
    elbowXPct: shoulderXPct + sideSign * 4,
    elbowYPct: 54,
    wristXPct: shoulderXPct + sideSign * 5,
    wristYPct: 70,
    armInFrontConfidence: 0,
    handGripConfidence: 0,
    deadbandLocked: false,
  };
}

export function shouldRenderMirrorBag(anchor: Pick<ShoulderAnchorState, 'bagRevealAlpha'>): boolean {
  return anchor.bagRevealAlpha > 0.02;
}

/**
 * Smoothly tracks shoulders, collarbone, wrists, and torso orientation from MediaPipe Pose landmarks
 * across full-length, half-body, and desk mirror distances while strictly guarding chin/face clearance.
 */
export function computeFluidShoulderAnchor(input: {
  landmarks: PoseLandmarkPoint[];
  bagWidthCm: number;
  carryStyle: CarryStyle;
  carrySide: CarrySide;
  prev: ShoulderAnchorState;
  fitAdjustment?: MirrorFitAdjustment;
}): ShoulderAnchorState {
  const lm = input.landmarks;
  if (!lm || lm.length < 25) {
    return {
      ...input.prev,
      shouldersInFrame: false,
      wristDetected: false,
      bagRevealAlpha: Math.max(0, input.prev.bagRevealAlpha - 0.14),
    };
  }

  const nose = lm[0];
  const lShoulder = lm[11];
  const rShoulder = lm[12];
  const lElbow = lm[13];
  const rElbow = lm[14];
  const lWrist = lm[15];
  const rWrist = lm[16];
  const lHip = lm[23];
  const rHip = lm[24];

  const shoulderVisOk =
    (lShoulder.visibility ?? 0.8) > 0.34 && (rShoulder.visibility ?? 0.8) > 0.34;

  // Coordinates are mirrored horizontally to match the boutique mirror selfie view
  const lsX = (1 - lShoulder.x) * 100;
  const rsX = (1 - rShoulder.x) * 100;
  const lsY = lShoulder.y * 100;
  const rsY = rShoulder.y * 100;

  const shoulderSpanPct = Math.hypot(lsX - rsX, lsY - rsY);
  const shoulderMidY = (lsY + rsY) * 0.5;
  // Accept realistic laptop/standing mirror spans up to 78% as long as both shoulders stay cleanly framed
  // and at least 20% chest depth remains below the collarbone line.
  const bothInsideStage =
    lsX > 2 &&
    lsX < 98 &&
    rsX > 2 &&
    rsX < 98 &&
    lsY > 6 &&
    lsY < 78 &&
    rsY > 6 &&
    rsY < 78 &&
    shoulderMidY < 77;

  const shouldersInFrame =
    shoulderVisOk && bothInsideStage && shoulderSpanPct >= 7 && shoulderSpanPct <= 78;

  if (!shouldersInFrame) {
    return {
      ...input.prev,
      shouldersInFrame: false,
      wristDetected: false,
      deadbandLocked: false,
      bagRevealAlpha: Math.max(0, input.prev.bagRevealAlpha - 0.14),
    };
  }

  const leftLandmarkIsViewerRight = lsX >= rsX;
  const rightSideX = leftLandmarkIsViewerRight ? lsX : rsX;
  const leftSideX = leftLandmarkIsViewerRight ? rsX : lsX;
  const rightSideY = leftLandmarkIsViewerRight ? lsY : rsY;
  const leftSideY = leftLandmarkIsViewerRight ? rsY : lsY;

  const activeShoulderX = input.carrySide === 'right' ? rightSideX : leftSideX;
  const activeShoulderY = input.carrySide === 'right' ? rightSideY : leftSideY;
  const farShoulderX = input.carrySide === 'right' ? leftSideX : rightSideX;
  const farShoulderY = input.carrySide === 'right' ? leftSideY : rightSideY;
  const activeShoulderZ =
    input.carrySide === 'right'
      ? (leftLandmarkIsViewerRight ? lShoulder.z : rShoulder.z) ?? 0
      : (leftLandmarkIsViewerRight ? rShoulder.z : lShoulder.z) ?? 0;

  const activeElbow =
    input.carrySide === 'right'
      ? leftLandmarkIsViewerRight
        ? lElbow
        : rElbow
      : leftLandmarkIsViewerRight
      ? rElbow
      : lElbow;
  const activeWrist =
    input.carrySide === 'right'
      ? leftLandmarkIsViewerRight
        ? lWrist
        : rWrist
      : leftLandmarkIsViewerRight
      ? rWrist
      : lWrist;

  const sideSign = input.carrySide === 'right' ? 1 : -1;
  const shoulderAngleDeg =
    (Math.atan2(rightSideY - leftSideY, Math.max(1, rightSideX - leftSideX)) * 180) / Math.PI;

  // Combine MediaPipe shoulder Z differential + nose-to-shoulder foreshortening asymmetry for solid 3D yaw
  const rawZDiff = (lShoulder.z ?? 0) - (rShoulder.z ?? 0);
  const noseValid = Boolean(nose && (nose.visibility ?? 0) > 0.35 && nose.y * 100 < shoulderMidY - 2);
  const noseXPct = noseValid ? (1 - nose.x) * 100 : (leftSideX + rightSideX) * 0.5;
  const shoulderCenterX = (leftSideX + rightSideX) * 0.5;
  const asymYaw = clamp(((noseXPct - shoulderCenterX) / Math.max(6, shoulderSpanPct * 0.5)) * 22, -16, 16);
  const yawDeg = clamp(rawZDiff * 85 + asymYaw * 0.45, -28, 28);
  const pitchDeg = clamp(((lShoulder.z ?? 0) + (rShoulder.z ?? 0)) * -18, -10, 10);
  const depthBoost = clamp(1 - ((lShoulder.z ?? 0) + (rShoulder.z ?? 0)) * 0.14, 0.9, 1.12);

  const hipVisible =
    ((lHip.visibility ?? 0) + (rHip.visibility ?? 0)) * 0.5 > 0.42 &&
    lHip.y < 0.96 &&
    rHip.y < 0.96;
  const hipMidY = hipVisible
    ? (lHip.y * 100 + rHip.y * 100) / 2
    : clamp(shoulderMidY + shoulderSpanPct * 0.72, 48, 72);
  const midHipX = hipVisible
    ? ((1 - lHip.x) * 100 + (1 - rHip.x) * 100) / 2
    : shoulderCenterX;

  const noseYPct = noseValid ? nose.y * 100 : shoulderMidY - shoulderSpanPct * 0.45;
  const chinCeilingYPct = clamp(
    Math.max(Math.min(lsY, rsY) - 2, noseYPct + shoulderSpanPct * 0.25),
    4,
    62
  );

  const neckXPct = shoulderCenterX;
  const neckYPct = clamp(shoulderMidY - shoulderSpanPct * 0.12, 4, 78);
  const sternumYPct = clamp(shoulderMidY + shoulderSpanPct * 0.28, Math.min(82, chinCeilingYPct + 4), 82);

  let strapOriginX = activeShoulderX;
  let strapOriginY = activeShoulderY;
  let targetAnchorX = activeShoulderX;
  let targetAnchorY = hipMidY;
  let targetCtrlX = activeShoulderX;
  let targetCtrlY = (activeShoulderY + targetAnchorY) * 0.5;
  let baseRoll = shoulderAngleDeg * 0.55;
  let wristDetected = false;

  if (input.carryStyle === 'crossbody') {
    // Anchor high strap near far trapezius/collarbone seam, never touching chin or ear
    strapOriginX = farShoulderX + (activeShoulderX - farShoulderX) * 0.24;
    strapOriginY = clamp(farShoulderY - Math.min(2.2, shoulderSpanPct * 0.035), chinCeilingYPct, 82);
    targetAnchorX = midHipX + sideSign * shoulderSpanPct * (hipVisible ? 0.25 : 0.22);
    const maxCrossY = hipVisible ? 82 : 72;
    targetAnchorY = clamp(hipMidY, Math.min(maxCrossY, Math.max(chinCeilingYPct + 18, 46)), maxCrossY);
    targetCtrlX = (strapOriginX + targetAnchorX) * 0.5 + sideSign * shoulderSpanPct * 0.035;
    targetCtrlY = (strapOriginY + targetAnchorY) * 0.52;
    baseRoll += sideSign * -2.8;
  } else if (input.carryStyle === 'shoulder') {
    // Tucked snugly onto the trapezius/collarbone hollow so straps never slip off the deltoid
    const shoulderHollowX = activeShoulderX - sideSign * (shoulderSpanPct * 0.03);
    const shoulderHollowY = clamp(
      activeShoulderY - Math.min(2.0, shoulderSpanPct * 0.035),
      Math.max(4, chinCeilingYPct - 2),
      80
    );
    strapOriginX = shoulderHollowX;
    strapOriginY = shoulderHollowY;
    targetAnchorX = shoulderHollowX;
    targetAnchorY = shoulderHollowY;
    targetCtrlX = strapOriginX;
    targetCtrlY = strapOriginY;
    baseRoll += sideSign * -1.8;
  } else {
    strapOriginX = activeShoulderX;
    strapOriginY = activeShoulderY + shoulderSpanPct * 0.42;
    if (activeWrist && (activeWrist.visibility ?? 0) > 0.45 && activeWrist.y < 0.92) {
      wristDetected = true;
      targetAnchorX = (1 - activeWrist.x) * 100 + sideSign * shoulderSpanPct * 0.06;
      const minHandY = Math.min(72, Math.max(chinCeilingYPct + 14, 30));
      targetAnchorY = clamp(activeWrist.y * 100 + 2.4, minHandY, 72);
    } else {
      targetAnchorX = activeShoulderX + sideSign * shoulderSpanPct * 0.12;
      targetAnchorY = clamp(activeShoulderY + shoulderSpanPct * 0.64, 44, 68);
    }
    targetCtrlX = targetAnchorX;
    targetCtrlY = targetAnchorY;
    baseRoll += sideSign * 1.0;
  }

  const fitAdj = input.fitAdjustment ?? DEFAULT_MIRROR_FIT_ADJUSTMENT;
  const yawCompensatedSpanPct = shoulderSpanPct / Math.max(0.76, Math.cos((yawDeg * Math.PI) / 180));

  // Normalize against adult glenohumeral joint span (~38 cm bone-to-bone tracked by PoseLandmarker 11..12)
  const bagWidthPct = clamp(
    yawCompensatedSpanPct * (input.bagWidthCm / 38) * depthBoost * clamp(fitAdj.scaleMult, 0.85, 1.15),
    6,
    38
  );

  const clampedOriginX = clamp(strapOriginX, 6, 94);
  const clampedOriginY = clamp(strapOriginY, 4, 80);
  const clampedAnchorX = clamp(targetAnchorX + clamp(fitAdj.shiftXPct, -12, 12), 10, 90);
  const clampedAnchorY = clamp(targetAnchorY + clamp(fitAdj.shiftYPct, -10, 10), 6, 86);

  const anchorDelta = Math.hypot(
    clampedAnchorX - input.prev.anchorXPct,
    clampedAnchorY - input.prev.anchorYPct
  );
  const sizeDelta = Math.abs(bagWidthPct - input.prev.bagWidthPct);

  let alpha = 0.85;
  let rotAlpha = 0.5;
  let nextDeadbandLocked = false;
  if (input.prev.shouldersInFrame) {
    const wasLocked = Boolean(input.prev.deadbandLocked);
    const lockPosThreshold = wasLocked ? 0.55 : 0.14;
    const lockSizeThreshold = wasLocked ? 0.45 : 0.14;
    if (anchorDelta < lockPosThreshold && sizeDelta < lockSizeThreshold) {
      alpha = 0;
      rotAlpha = 0.08;
      nextDeadbandLocked = true;
    } else if (anchorDelta < 2.6) {
      alpha = 0.16;
      rotAlpha = 0.14;
    } else if (anchorDelta > 9) {
      alpha = 0.45;
      rotAlpha = 0.28;
    } else {
      alpha = 0.28;
      rotAlpha = 0.2;
    }
  }

  const nextShoulderX =
    input.prev.shoulderXPct + (clampedOriginX - input.prev.shoulderXPct) * alpha;
  const nextShoulderY =
    input.prev.shoulderYPct + (clampedOriginY - input.prev.shoulderYPct) * alpha;
  const nextAnchorX =
    input.prev.anchorXPct + (clampedAnchorX - input.prev.anchorXPct) * alpha;
  const nextAnchorY =
    input.prev.anchorYPct + (clampedAnchorY - input.prev.anchorYPct) * alpha;

  const dxVel = nextAnchorX - input.prev.anchorXPct;
  const nextVelX = clamp(input.prev.pendulumVelX * 0.72 + dxVel * 0.28, -4, 4);
  const swayOffsetDeg = !nextDeadbandLocked ? clamp(-nextVelX * 1.15, -4.5, 4.5) : 0;
  const targetRoll = clamp(baseRoll + swayOffsetDeg, -11, 11);

  const elbowVisible = activeElbow && (activeElbow.visibility ?? 0) > 0.35;
  const wristVisibleNow = activeWrist && (activeWrist.visibility ?? 0) > 0.4;
  const targetElbowX = elbowVisible
    ? clamp((1 - activeElbow.x) * 100, 4, 96)
    : activeShoulderX + sideSign * shoulderSpanPct * 0.08;
  const targetElbowY = elbowVisible
    ? clamp(activeElbow.y * 100, 12, 95)
    : activeShoulderY + shoulderSpanPct * 0.55;
  const targetWristX = wristVisibleNow
    ? clamp((1 - activeWrist.x) * 100, 4, 96)
    : targetElbowX + sideSign * shoulderSpanPct * 0.04;
  const targetWristY = wristVisibleNow
    ? clamp(activeWrist.y * 100, 16, 95)
    : targetElbowY + shoulderSpanPct * 0.45;

  const armZDelta = elbowVisible ? activeShoulderZ - (activeElbow.z ?? activeShoulderZ) : 0;
  const wristZDelta = wristVisibleNow ? activeShoulderZ - (activeWrist.z ?? activeShoulderZ) : 0;
  const armFrontRaw =
    wristVisibleNow || elbowVisible
      ? clamp((Math.max(armZDelta, wristZDelta) - 0.04) * 5.2, 0, 1)
      : 0;
  const handGripRaw =
    input.carryStyle === 'hand' && wristDetected
      ? clamp(((activeWrist?.visibility ?? 0.5) - 0.35) * 1.6, 0, 1)
      : 0;

  const structAlpha = Math.max(0.16, alpha);

  return {
    shoulderXPct: nextShoulderX,
    shoulderYPct: nextShoulderY,
    anchorXPct: nextAnchorX,
    anchorYPct: nextAnchorY,
    strapCtrlXPct: input.prev.strapCtrlXPct + (targetCtrlX - input.prev.strapCtrlXPct) * alpha,
    strapCtrlYPct: input.prev.strapCtrlYPct + (targetCtrlY - input.prev.strapCtrlYPct) * alpha,
    farShoulderXPct:
      input.prev.farShoulderXPct + (farShoulderX - input.prev.farShoulderXPct) * structAlpha,
    farShoulderYPct:
      input.prev.farShoulderYPct + (farShoulderY - input.prev.farShoulderYPct) * structAlpha,
    activeShoulderXPct:
      input.prev.activeShoulderXPct +
      (activeShoulderX - input.prev.activeShoulderXPct) * structAlpha,
    activeShoulderYPct:
      input.prev.activeShoulderYPct +
      (activeShoulderY - input.prev.activeShoulderYPct) * structAlpha,
    torsoMidXPct:
      input.prev.torsoMidXPct + (shoulderCenterX - input.prev.torsoMidXPct) * structAlpha,
    hipMidXPct:
      input.prev.hipMidXPct + (midHipX - input.prev.hipMidXPct) * structAlpha,
    hipMidYPct:
      input.prev.hipMidYPct + (hipMidY - input.prev.hipMidYPct) * structAlpha,
    sternumYPct:
      input.prev.sternumYPct + (sternumYPct - input.prev.sternumYPct) * structAlpha,
    chinCeilingYPct:
      input.prev.chinCeilingYPct + (chinCeilingYPct - input.prev.chinCeilingYPct) * structAlpha,
    shoulderSpanPct:
      input.prev.shoulderSpanPct + (yawCompensatedSpanPct - input.prev.shoulderSpanPct) * structAlpha,
    bagWidthPct: input.prev.bagWidthPct + (bagWidthPct - input.prev.bagWidthPct) * alpha,
    rollDeg: input.prev.rollDeg + (targetRoll - input.prev.rollDeg) * rotAlpha,
    yawDeg: input.prev.yawDeg + (yawDeg - input.prev.yawDeg) * rotAlpha,
    pitchDeg: input.prev.pitchDeg + (pitchDeg - input.prev.pitchDeg) * rotAlpha,
    pendulumVelX: nextVelX,
    shouldersInFrame: true,
    hipVisible,
    wristDetected,
    trackingQuality: 'full-pose',
    bagRevealAlpha: clamp(input.prev.bagRevealAlpha + 0.16, 0, 1),
    neckXPct: input.prev.neckXPct + (neckXPct - input.prev.neckXPct) * Math.max(0.12, alpha),
    neckYPct: input.prev.neckYPct + (neckYPct - input.prev.neckYPct) * Math.max(0.12, alpha),
    elbowXPct: input.prev.elbowXPct + (targetElbowX - input.prev.elbowXPct) * Math.max(0.18, alpha),
    elbowYPct: input.prev.elbowYPct + (targetElbowY - input.prev.elbowYPct) * Math.max(0.18, alpha),
    wristXPct: input.prev.wristXPct + (targetWristX - input.prev.wristXPct) * Math.max(0.22, alpha),
    wristYPct: input.prev.wristYPct + (targetWristY - input.prev.wristYPct) * Math.max(0.22, alpha),
    armInFrontConfidence:
      input.prev.armInFrontConfidence + (armFrontRaw - input.prev.armInFrontConfidence) * 0.25,
    handGripConfidence:
      input.prev.handGripConfidence + (handGripRaw - input.prev.handGripConfidence) * 0.25,
    deadbandLocked: nextDeadbandLocked,
  };
}

/**
 * Resolves live mirror placement cleanly: activates bag overlay ONLY when full torso shoulders
 * are framed (`full-pose`), and cleanly hides the bag (`bagRevealAlpha -> 0`) during closeups
 * (`upper-frame`) or empty mirror states (`standby`) so bags never overlay on faces or necks.
 */
export function computeMirrorPlacementAnchor(input: {
  landmarks: PoseLandmarkPoint[] | null;
  bagWidthCm: number;
  carryStyle: CarryStyle;
  carrySide: CarrySide;
  prev: ShoulderAnchorState;
  fitAdjustment?: MirrorFitAdjustment;
}): ShoulderAnchorState {
  if (input.landmarks && input.landmarks.length >= 25) {
    const fullResult = computeFluidShoulderAnchor({
      landmarks: input.landmarks,
      bagWidthCm: input.bagWidthCm,
      carryStyle: input.carryStyle,
      carrySide: input.carrySide,
      prev: input.prev,
      fitAdjustment: input.fitAdjustment,
    });
    if (fullResult.shouldersInFrame) {
      return fullResult;
    }

    const nose = input.landmarks[0];
    const lShoulder = input.landmarks[11];
    const rShoulder = input.landmarks[12];
    const hasFaceOrShoulderHint =
      (nose && (nose.visibility ?? 0.5) > 0.35 && nose.y > 0.01 && nose.y < 0.85) ||
      (lShoulder && (lShoulder.visibility ?? 0) > 0.25 && lShoulder.y < 1.0) ||
      (rShoulder && (rShoulder.visibility ?? 0) > 0.25 && rShoulder.y < 1.0);

    if (hasFaceOrShoulderHint) {
      return {
        ...input.prev,
        shouldersInFrame: false,
        wristDetected: false,
        trackingQuality: 'upper-frame',
        bagRevealAlpha: Math.max(0, input.prev.bagRevealAlpha - 0.14),
        armInFrontConfidence: input.prev.armInFrontConfidence * 0.8,
        handGripConfidence: input.prev.handGripConfidence * 0.8,
      };
    }
  }

  const target = createInitialShoulderAnchor(input.bagWidthCm, input.carryStyle, input.carrySide);
  return {
    ...target,
    bagRevealAlpha: Math.max(0, input.prev.bagRevealAlpha - 0.16),
    trackingQuality: 'standby',
  };
}

export function computeAmbientLightFilter(
  sample: AmbientLightSample,
  moodId: LightingMoodId
): string {
  const mood = LIGHTING_MOODS[moodId];
  const brightnessOffset = clamp((sample.luma - 142) / 280, -0.32, 0.08);
  const contrastScale = clamp(0.88 + (sample.luma / 255) * 0.1, 0.86, 0.98);
  const sepiaBoost = clamp(Math.max(0, sample.warmth) / 145, 0, 0.22);
  const satScale = clamp(0.88 + (sample.luma / 255) * 0.1, 0.85, 0.98);
  const finalBrightness = (1 + brightnessOffset).toFixed(2);
  const sepiaPart = sepiaBoost > 0.01 ? ` sepia(${sepiaBoost.toFixed(2)})` : '';
  return `${mood.bagFilterCss} brightness(${finalBrightness}) contrast(${contrastScale.toFixed(
    2
  )}) saturate(${satScale.toFixed(2)}) blur(0.45px)${sepiaPart}`;
}

/**
 * Maps real-time room directional luminance & color balance to 3D WebGL directional key-light,
 * hemisphere ambient fill, shadow projection vector, and camera sensor composite filters.
 */
export function computeRoomLightResponse(
  sample: AmbientLightSample,
  moodId: LightingMoodId
): RoomLightResponse {
  const dirX = clamp(sample.lightDirX ?? -0.45, -1, 1);
  const dirY = clamp(sample.lightDirY ?? -0.55, -1, 0.2);
  const lumaNorm = clamp(sample.luma / 255, 0.15, 0.95);
  const warmth = clamp(sample.warmth, -40, 40);

  let moodTint = 0xfff8f0;
  let moodEnvMult = 1.0;
  if (moodId === 'warm') {
    moodTint = 0xffe4c4;
    moodEnvMult = 0.95;
  } else if (moodId === 'gallery') {
    moodTint = 0xf4f7fb;
    moodEnvMult = 1.05;
  } else if (moodId === 'dusk') {
    moodTint = 0xc6d3e8;
    moodEnvMult = 0.68;
  }

  // Warmth shift blended cleanly onto key light hex
  const warmShift = clamp(warmth / 40, -1, 1);
  const r = Math.round(clamp(245 + warmShift * 10, 210, 255));
  const g = Math.round(clamp(242 + warmShift * 2, 210, 252));
  const b = Math.round(clamp(240 - warmShift * 24, 185, 255));
  const roomKeyHex = (r << 16) | (g << 8) | b;

  // Blend room key color with selected mood tint
  const mixChan = (a: number, c: number, t: number) => Math.round(a * (1 - t) + c * t);
  const mr = mixChan((roomKeyHex >> 16) & 255, (moodTint >> 16) & 255, 0.35);
  const mg = mixChan((roomKeyHex >> 8) & 255, (moodTint >> 8) & 255, 0.35);
  const mb = mixChan(roomKeyHex & 255, moodTint & 255, 0.35);
  const keyColorHex = (mr << 16) | (mg << 8) | mb;

  const avg = sample.rgbAvg ?? [sample.luma, sample.luma, sample.luma];
  const gr = Math.round(clamp(avg[0] * 0.65 + 24, 24, 165));
  const gg = Math.round(clamp(avg[1] * 0.65 + 24, 24, 165));
  const gb = Math.round(clamp(avg[2] * 0.68 + 26, 26, 175));
  const hemiGroundHex = (gr << 16) | (gg << 8) | gb;

  const blackLift = clamp((sample.blackFloor ?? 16) / 255, 0, 0.22);
  const whiteCeil = clamp((sample.whiteCeiling ?? 225) / 255, 0.62, 1.0);
  const dynamicSpan = clamp(whiteCeil - blackLift, 0.45, 0.96);

  const keyIntensity = clamp(1.1 + lumaNorm * 1.15, 0.85, 2.2) * moodEnvMult;
  const hemiIntensity = clamp(0.65 + lumaNorm * 0.65, 0.55, 1.35) * moodEnvMult;
  const envIntensity = clamp(0.45 + lumaNorm * 0.45, 0.38, 0.92) * moodEnvMult;

  return {
    keyPos: [dirX * 3.6, -dirY * 2.8 + 1.4, 3.2],
    keyColorHex,
    keyIntensity,
    hemiSkyHex: keyColorHex,
    hemiGroundHex,
    hemiIntensity,
    envIntensity,
    shadowOffsetX: -dirX * 11,
    shadowOffsetY: Math.max(4, -dirY * 10 + 5),
    compositeFilterCss: `${computeAmbientLightFilter(sample, moodId)} contrast(${clamp(
      0.86 + dynamicSpan * 0.14,
      0.84,
      0.99
    ).toFixed(2)})`,
  };
}

