import { CarrySide, CarryStyle, ShoulderAnchorState } from './mirrorTracking';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface BagContourSample {
  /** Normalized Y fraction inside sprite (0 = top of sprite, 1 = bottom of sprite) */
  yFrac: number;
  /** Left solid silhouette edge (0..1 across sprite width) */
  leftXFrac: number;
  /** Right solid silhouette edge (0..1 across sprite width) */
  rightXFrac: number;
}

export interface Strap3DPlan {
  hasStrap: boolean;
  frontPoints: Vec3Tuple[];
  backPoints: Vec3Tuple[];
  strapWidthWorld: number;
  claspPos: Vec3Tuple;
  shoulderCrestScreenY: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function stagePercentToWorld(input: {
  pctX: number;
  pctY: number;
  worldZ: number;
  cameraZ: number;
  fovDeg: number;
  aspect: number;
}): Vec3Tuple {
  const depthDist = Math.max(0.2, input.cameraZ - input.worldZ);
  const halfFov = ((input.fovDeg * Math.PI) / 180) * 0.5;
  const visibleH = 2 * depthDist * Math.tan(halfFov);
  const visibleW = visibleH * Math.max(0.2, input.aspect);
  return {
    x: (input.pctX / 100 - 0.5) * visibleW,
    y: (0.5 - input.pctY / 100) * visibleH,
    z: input.worldZ,
  };
}

export function worldToStagePx(input: {
  point: Vec3Tuple;
  cameraZ: number;
  fovDeg: number;
  stageW: number;
  stageH: number;
}): { x: number; y: number } {
  const depthDist = Math.max(0.2, input.cameraZ - input.point.z);
  const halfFov = ((input.fovDeg * Math.PI) / 180) * 0.5;
  const visibleH = 2 * depthDist * Math.tan(halfFov);
  const aspect = input.stageW / Math.max(1, input.stageH);
  const visibleW = visibleH * aspect;
  return {
    x: (input.point.x / Math.max(0.001, visibleW) + 0.5) * input.stageW,
    y: (0.5 - input.point.y / Math.max(0.001, visibleH)) * input.stageH,
  };
}

/**
 * Transforms a bag-local 3D point (before rotation) into world space using ZYX Euler order
 * matching Three.js Object3D rotation (pitch X -> yaw Y -> roll Z).
 */
export function transformLocal3DToWorld(input: {
  origin: Vec3Tuple;
  local: Vec3Tuple;
  pitchRad: number;
  yawRad: number;
  rollRad: number;
}): Vec3Tuple {
  const { x: lx, y: ly, z: lz } = input.local;
  // Rotation order XYZ
  const cx = Math.cos(input.pitchRad);
  const sx = Math.sin(input.pitchRad);
  const y1 = ly * cx - lz * sx;
  const z1 = ly * sx + lz * cx;

  const cy = Math.cos(input.yawRad);
  const sy = Math.sin(input.yawRad);
  const x2 = lx * cy + z1 * sy;
  const z2 = -lx * sy + z1 * cy;

  const cz = Math.cos(input.rollRad);
  const sz = Math.sin(input.rollRad);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;

  return {
    x: input.origin.x + x3,
    y: input.origin.y + y3,
    z: input.origin.z + z2,
  };
}

/**
 * Computes a realistic 3D chest-contouring & shoulder-wrapping strap spline for Crossbody or Shoulder
 * modes, splitting cleanly into a front-of-torso pass and a behind-shoulder pass for silhouette masking.
 */
export function computeWearableStrap3DPlan(input: {
  carryStyle: CarryStyle;
  carrySide: CarrySide;
  anchor: ShoulderAnchorState;
  bagOriginWorld: Vec3Tuple;
  outerRingWorld: Vec3Tuple;
  innerRingWorld: Vec3Tuple;
  strapWidthWorld: number;
  cameraZ: number;
  fovDeg: number;
  stageW: number;
  stageH: number;
}): Strap3DPlan {
  if (input.carryStyle === 'hand') {
    return {
      hasStrap: false,
      frontPoints: [],
      backPoints: [],
      strapWidthWorld: input.strapWidthWorld,
      claspPos: input.outerRingWorld,
      shoulderCrestScreenY: 0,
    };
  }

  const aspect = input.stageW / Math.max(1, input.stageH);
  const sideSign = input.carrySide === 'right' ? 1 : -1;

  if (input.carryStyle === 'crossbody') {
    // Anchor far shoulder seam cleanly along trapezius, strictly below chin ceiling
    const crestXPct = clamp(
      input.anchor.farShoulderXPct +
        (input.anchor.torsoMidXPct - input.anchor.farShoulderXPct) * 0.24,
      8,
      92
    );
    const crestYPct = clamp(
      input.anchor.farShoulderYPct - Math.min(1.6, input.anchor.shoulderSpanPct * 0.03),
      input.anchor.chinCeilingYPct,
      78
    );

    const p0 = input.outerRingWorld;
    const midChest = stagePercentToWorld({
      pctX:
        (input.anchor.anchorXPct * 0.45 + crestXPct * 0.55) +
        sideSign * input.anchor.shoulderSpanPct * 0.03,
      pctY:
        input.anchor.anchorYPct * 0.35 +
        crestYPct * 0.65,
      worldZ: p0.z + 0.06,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      aspect,
    });
    const collarbonePoint = stagePercentToWorld({
      pctX: crestXPct + sideSign * input.anchor.shoulderSpanPct * 0.04,
      pctY: Math.max(input.anchor.chinCeilingYPct + 1.5, crestYPct + 3.2),
      worldZ: 0.045,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      aspect,
    });
    const crestPoint = stagePercentToWorld({
      pctX: crestXPct,
      pctY: crestYPct,
      worldZ: -0.015,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      aspect,
    });
    const behindShoulderMid = stagePercentToWorld({
      pctX: crestXPct - sideSign * input.anchor.shoulderSpanPct * 0.04,
      pctY: crestYPct + 3.8,
      worldZ: -0.14,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      aspect,
    });
    const behindBackLow = stagePercentToWorld({
      pctX: crestXPct + sideSign * input.anchor.shoulderSpanPct * 0.12,
      pctY: crestYPct + 15,
      worldZ: -0.22,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      aspect,
    });

    const crestScreen = worldToStagePx({
      point: crestPoint,
      cameraZ: input.cameraZ,
      fovDeg: input.fovDeg,
      stageW: input.stageW,
      stageH: input.stageH,
    });

    return {
      hasStrap: true,
      frontPoints: [
        p0,
        {
          x: p0.x * 0.6 + midChest.x * 0.4,
          y: p0.y * 0.65 + midChest.y * 0.35,
          z: p0.z + 0.035,
        },
        midChest,
        collarbonePoint,
        crestPoint,
      ],
      backPoints: [crestPoint, behindShoulderMid, behindBackLow],
      strapWidthWorld: input.strapWidthWorld,
      claspPos: p0,
      shoulderCrestScreenY: crestScreen.y,
    };
  }

  // Shoulder carry: front strap rises from bag D-ring to active shoulder trapezius hollow,
  // curves over shoulder apex, and returns behind the shoulder to the rear side of the bag.
  const apexXPct = clamp(
    input.anchor.activeShoulderXPct - sideSign * input.anchor.shoulderSpanPct * 0.045,
    6,
    94
  );
  const apexYPct = clamp(
    input.anchor.activeShoulderYPct - Math.min(1.6, input.anchor.shoulderSpanPct * 0.03),
    Math.max(4, input.anchor.chinCeilingYPct - 2),
    76
  );

  const frontRing = input.outerRingWorld;
  const backRing = {
    x: input.innerRingWorld.x * 0.35 + input.outerRingWorld.x * 0.65,
    y: input.outerRingWorld.y,
    z: input.bagOriginWorld.z - Math.abs(input.outerRingWorld.z - input.bagOriginWorld.z) * 0.85,
  };

  const upperFrontChest = stagePercentToWorld({
    pctX: apexXPct + sideSign * input.anchor.shoulderSpanPct * 0.025,
    pctY: apexYPct + 7.5,
    worldZ: frontRing.z + 0.035,
    cameraZ: input.cameraZ,
    fovDeg: input.fovDeg,
    aspect,
  });
  const shoulderApex = stagePercentToWorld({
    pctX: apexXPct,
    pctY: apexYPct,
    worldZ: 0.0,
    cameraZ: input.cameraZ,
    fovDeg: input.fovDeg,
    aspect,
  });
  const upperBehindShoulder = stagePercentToWorld({
    pctX: apexXPct - sideSign * input.anchor.shoulderSpanPct * 0.015,
    pctY: apexYPct + 6.5,
    worldZ: -0.14,
    cameraZ: input.cameraZ,
    fovDeg: input.fovDeg,
    aspect,
  });

  const apexScreen = worldToStagePx({
    point: shoulderApex,
    cameraZ: input.cameraZ,
    fovDeg: input.fovDeg,
    stageW: input.stageW,
    stageH: input.stageH,
  });

  return {
    hasStrap: true,
    frontPoints: [
      frontRing,
      {
        x: (frontRing.x + upperFrontChest.x) * 0.5,
        y: (frontRing.y + upperFrontChest.y) * 0.5,
        z: frontRing.z + 0.025,
      },
      upperFrontChest,
      shoulderApex,
    ],
    backPoints: [shoulderApex, upperBehindShoulder, backRing],
    strapWidthWorld: input.strapWidthWorld,
    claspPos: frontRing,
    shoulderCrestScreenY: apexScreen.y,
  };
}
