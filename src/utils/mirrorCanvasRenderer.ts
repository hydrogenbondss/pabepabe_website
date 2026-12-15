import {
  AmbientLightSample,
  BagMirrorAnatomy,
  CarrySide,
  CarryStyle,
  computeBagBodyBoundsFromProfile,
  computeRoomLightResponse,
  LIGHTING_MOODS,
  LightingMoodId,
  ShoulderAnchorState,
  shouldRenderMirrorBag,
} from './mirrorTracking';
import { BagContourSample } from './mirrorStrapMath';
import type { MirrorWebGLBagRenderer } from './mirrorWebGLBag';

export interface BoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PreparedTryOnSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  bodyX0Frac: number;
  bodyX1Frac: number;
  bodyCenterXFrac: number;
  bodySpanFrac: number;
  pouchTopYFrac: number;
  leftRingXFrac: number;
  rightRingXFrac: number;
  ringYFrac: number;
  handleApexXFrac: number;
  handleApexYFrac: number;
  keepsTopHandleArch: boolean;
  contour: BagContourSample[];
  leatherRgb: [number, number, number];
}

/**
 * Computes where a media element (`object-cover` for live camera or `object-contain` for uploads)
 * actually draws inside the stage rectangle so pose landmarks map 1:1 to screen coordinates.
 */
export function computeMediaStageRect(
  sourceW: number,
  sourceH: number,
  stageW: number,
  stageH: number,
  fit: 'cover' | 'contain'
): BoxRect {
  const safeSrcW = Math.max(1, sourceW);
  const safeSrcH = Math.max(1, sourceH);
  const safeStageW = Math.max(1, stageW);
  const safeStageH = Math.max(1, stageH);

  const scale =
    fit === 'cover'
      ? Math.max(safeStageW / safeSrcW, safeStageH / safeSrcH)
      : Math.min(safeStageW / safeSrcW, safeStageH / safeSrcH);

  const width = safeSrcW * scale;
  const height = safeSrcH * scale;
  return {
    x: (safeStageW - width) * 0.5,
    y: (safeStageH - height) * 0.5,
    width,
    height,
  };
}

export function mapMediaLandmarkToStage(
  normX: number,
  normY: number,
  mediaRect: BoxRect,
  stageW: number,
  stageH: number
): { x: number; y: number } {
  return {
    x: (mediaRect.x + normX * mediaRect.width) / Math.max(1, stageW),
    y: (mediaRect.y + normY * mediaRect.height) / Math.max(1, stageH),
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 24,
      parseInt(clean[1] + clean[1], 16) || 24,
      parseInt(clean[2] + clean[2], 16) || 24,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 24,
      parseInt(clean.slice(2, 4), 16) || 24,
      parseInt(clean.slice(4, 6), 16) || 24,
    ];
  }
  return [24, 24, 24];
}

export function computeLeatherStrapColors(variantHex: string): {
  base: string;
  highlight: string;
  edgeShadow: string;
  hardware: string;
} {
  const [r, g, b] = parseHexRgb(variantHex);
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  const base = `rgb(${r}, ${g}, ${b})`;
  const hiBoost = lum < 0.25 ? 58 : 26;
  const hiAlpha = lum < 0.2 ? 0.62 : 0.52;
  const highlight = `rgba(${clampByte(r + hiBoost)}, ${clampByte(g + hiBoost)}, ${clampByte(
    b + hiBoost
  )}, ${hiAlpha})`;
  const edgeShadow = `rgba(${clampByte(r * 0.58)}, ${clampByte(g * 0.58)}, ${clampByte(
    b * 0.58
  )}, 0.92)`;
  const hardware = lum < 0.35 ? 'rgba(208, 212, 218, 0.92)' : 'rgba(130, 134, 140, 0.92)';

  return { base, highlight, edgeShadow, hardware };
}

/**
 * Transforms a local bag-space point (relative to bag origin at (0,0) before rotate/scale)
 * into stage coordinates so hardware points stay aligned under yaw/roll transforms.
 */
export function transformBagPointToStage(input: {
  originX: number;
  originY: number;
  localX: number;
  localY: number;
  rollRad: number;
  yawScaleX: number;
}): { x: number; y: number } {
  const sx = input.localX * input.yawScaleX;
  const sy = input.localY;
  const cos = Math.cos(input.rollRad);
  const sin = Math.sin(input.rollRad);
  return {
    x: input.originX + sx * cos - sy * sin,
    y: input.originY + sx * sin + sy * cos,
  };
}

/**
 * Analyzes a loaded bag cutout image, measures its true leather pouch center/span (ignoring
 * flat-lay studio table straps), strips stray horizontal flat-lay tails, and softly trims
 * excess tall studio straps in crossbody/hand mode while preserving real leather handle photography.
 */
export function prepareTryOnBagSprite(
  bagImg: HTMLImageElement,
  anatomy: BagMirrorAnatomy,
  carryStyle: CarryStyle,
  variantHex = '#1e1e1e'
): PreparedTryOnSprite | null {
  if (typeof document === 'undefined') return null;
  const natW = bagImg.naturalWidth || bagImg.width;
  const natH = bagImg.naturalHeight || bagImg.height;
  if (natW <= 0 || natH <= 0) return null;

  const maxSide = 680;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const w = Math.max(8, Math.round(natW * scale));
  const h = Math.max(8, Math.round(natH * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!wCtx) return null;
  wCtx.drawImage(bagImg, 0, 0, w, h);

  const imgData = wCtx.getImageData(0, 0, w, h);
  const px = imgData.data;

  const [vr, vg, vb] = parseHexRgb(variantHex);
  const variantLum = (0.299 * vr + 0.587 * vg + 0.114 * vb) / 255;
  const bagIsBright = variantLum > 0.72;

  // Pass 1: Boundary-connected peel for opaque studio paper floor shadows & pure-white edge bleed
  const total = w * h;
  const visited = new Uint8Array(total);
  const shadowQueue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  for (let i = 0; i < total; i += 1) {
    if (px[i * 4 + 3] < 36) {
      visited[i] = 1;
      shadowQueue[qTail++] = i;
    }
  }

  const isNeutralStudioFloor = (idx: number): boolean => {
    const o = idx * 4;
    const a = px[o + 3];
    if (a === 0) return false;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const chroma = maxC - minC;
    if (chroma > 16) return false;
    const y = (idx - (idx % w)) / w;
    if (bagIsBright) {
      return a < 185 && minC >= 200;
    }
    return minC >= 192 && (y >= h * 0.72 || a < 236 || minC >= 224);
  };

  while (qHead < qTail) {
    const cur = shadowQueue[qHead++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < w ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy + 1 < h ? cur + w : -1,
    ];
    for (let k = 0; k < 4; k += 1) {
      const n = neighbors[k];
      if (n >= 0 && !visited[n] && isNeutralStudioFloor(n)) {
        visited[n] = 1;
        px[n * 4 + 3] = 0;
        shadowQueue[qTail++] = n;
      }
    }
  }

  // Pass 2: White-matte color decontamination + subtle edge anti-halo feathering
  for (let i = 0; i < total; i += 1) {
    const o = i * 4;
    const aByte = px[o + 3];
    if (aByte === 0) continue;

    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    const minC = Math.min(r, g, b);
    const chroma = Math.max(r, g, b) - minC;

    if (!bagIsBright && minC >= 168 && chroma <= 18) {
      const cx = i % w;
      const cy = (i - cx) / w;
      const touchesTransparent =
        (cx > 0 && px[(i - 1) * 4 + 3] < 24) ||
        (cx + 1 < w && px[(i + 1) * 4 + 3] < 24) ||
        (cy > 0 && px[(i - w) * 4 + 3] < 24) ||
        (cy + 1 < h && px[(i + w) * 4 + 3] < 24);
      if (touchesTransparent && (aByte < 245 || minC >= 198)) {
        px[o + 3] = Math.round(aByte * 0.16);
        continue;
      }
    }

    if (aByte >= 238) continue;
    const a = aByte / 255;
    if (a < 0.45 && minC > 175 && chroma < 18) {
      px[o + 3] = Math.round(aByte * a * 0.55);
      continue;
    }
    const invBg = (1 - a) * 255;
    px[o] = Math.max(0, Math.min(255, Math.round((r - invBg) / a)));
    px[o + 1] = Math.max(0, Math.min(255, Math.round((g - invBg) / a)));
    px[o + 2] = Math.max(0, Math.min(255, Math.round((b - invBg) / a)));
  }
  wCtx.putImageData(imgData, 0, 0);

  // Measure column density in lower 54% (dense pouch body region)
  const lowerYStart = Math.floor(h * 0.46);
  const lowerRows = Math.max(1, h - lowerYStart);
  const lowerColCoverage: number[] = new Array(w).fill(0);
  for (let x = 0; x < w; x += 1) {
    let solid = 0;
    for (let y = lowerYStart; y < h; y += 1) {
      if (px[(y * w + x) * 4 + 3] > 42) solid += 1;
    }
    lowerColCoverage[x] = solid / lowerRows;
  }

  const firstPass = computeBagBodyBoundsFromProfile({
    lowerColCoverage,
    midRowCoverage: new Array(h).fill(0),
    defaultBodyTopFrac: anatomy.bodyTopFrac,
    defaultBodySpanFrac: anatomy.bodySpanFrac,
  });

  const bxStart = Math.max(0, Math.floor(firstPass.bodyX0Frac * w));
  const bxEnd = Math.min(w - 1, Math.ceil(firstPass.bodyX1Frac * w));
  const midRowCoverage: number[] = new Array(h).fill(0);
  for (let y = 0; y < h; y += 1) {
    let solid = 0;
    for (let x = bxStart; x <= bxEnd; x += 1) {
      if (px[(y * w + x) * 4 + 3] > 42) solid += 1;
    }
    midRowCoverage[y] = solid / w;
  }

  const bounds = computeBagBodyBoundsFromProfile({
    lowerColCoverage,
    midRowCoverage,
    defaultBodyTopFrac: anatomy.bodyTopFrac,
    defaultBodySpanFrac: anatomy.bodySpanFrac,
  });

  let apexSumX = 0;
  let apexCount = 0;
  let apexMinY = h;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (px[(y * w + x) * 4 + 3] > 50) {
        if (y < apexMinY) apexMinY = y;
        if (y <= apexMinY + Math.max(8, h * 0.06)) {
          apexSumX += x;
          apexCount += 1;
        }
      }
    }
    if (apexMinY < h && y > apexMinY + Math.max(8, h * 0.06)) break;
  }
  const handleApexXFrac = apexCount > 0 ? apexSumX / apexCount / w : bounds.bodyCenterXFrac;
  const handleApexYFrac = apexMinY < h ? apexMinY / h : 0.03;

  const hasTallShoulderLoop = bounds.pouchTopYFrac > 0.37;
  const keepsTopHandleArch = !hasTallShoulderLoop;

  // Strip horizontal flat-lay studio table straps poking sideways from pouch
  if (bounds.hasHorizontalFlatStraps) {
    const keepMinX = Math.max(0, Math.floor((bounds.bodyX0Frac - 0.04) * w));
    const keepMaxX = Math.min(w - 1, Math.ceil((bounds.bodyX1Frac + 0.04) * w));
    const lowerCutY = Math.floor(bounds.pouchTopYFrac * h);
    for (let y = lowerCutY; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (x < keepMinX || x > keepMaxX) {
          px[(y * w + x) * 4 + 3] = 0;
        }
      }
    }
    wCtx.putImageData(imgData, 0, 0);
  }

  // Preserve photographed shoulder loops in shoulder mode; gently trim tall loops in crossbody mode
  // while retaining real leather handle/strap stubs in hand mode so no vector stroke is ever needed.
  const cropTopPx =
    carryStyle === 'crossbody' && hasTallShoulderLoop
      ? Math.max(0, Math.round((bounds.pouchTopYFrac - 0.03) * h))
      : carryStyle === 'hand' && hasTallShoulderLoop
      ? Math.max(0, Math.round((bounds.pouchTopYFrac - 0.14) * h))
      : 0;
  const outH = Math.max(12, h - cropTopPx);
  const outW = w;

  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = outW;
  spriteCanvas.height = outH;
  const sCtx = spriteCanvas.getContext('2d');
  if (!sCtx) return null;

  sCtx.drawImage(workCanvas, 0, cropTopPx, outW, outH, 0, 0, outW, outH);

  // Softly fade cut edge where strap tucks over shoulder or behind hand grip
  if (cropTopPx > 0) {
    sCtx.save();
    sCtx.globalCompositeOperation = 'destination-in';
    const seamFade = sCtx.createLinearGradient(0, 0, 0, Math.max(10, outH * 0.12));
    seamFade.addColorStop(0, 'rgba(0,0,0,0.08)');
    seamFade.addColorStop(1, 'rgba(0,0,0,1)');
    sCtx.fillStyle = seamFade;
    sCtx.fillRect(0, 0, outW, outH);
    sCtx.fillStyle = 'rgba(0,0,0,1)';
    sCtx.fillRect(0, Math.max(10, outH * 0.12), outW, outH);
    sCtx.restore();
  } else if (carryStyle === 'shoulder') {
    sCtx.save();
    sCtx.globalCompositeOperation = 'destination-in';
    const wrapFade = sCtx.createLinearGradient(0, 0, 0, outH);
    wrapFade.addColorStop(0, 'rgba(0,0,0,0.18)');
    wrapFade.addColorStop(0.08, 'rgba(0,0,0,1)');
    wrapFade.addColorStop(1, 'rgba(0,0,0,1)');
    sCtx.fillStyle = wrapFade;
    sCtx.fillRect(0, 0, outW, outH);
    sCtx.restore();
  }

  const adjPouchTop = Math.max(0.02, (bounds.pouchTopYFrac * h - cropTopPx) / outH);
  const ringInset = Math.min(0.14, bounds.bodySpanFrac * 0.12);
  const leftRingXFrac = bounds.bodyX0Frac + ringInset;
  const rightRingXFrac = bounds.bodyX1Frac - ringInset;
  const ringYFrac =
    cropTopPx > 0
      ? Math.min(0.28, adjPouchTop + 0.04)
      : Math.min(0.68, adjPouchTop + 0.035);

  // Extract contoured silhouette slices & median leather RGB from prepared sprite pixels
  const sData = sCtx.getImageData(0, 0, outW, outH).data;
  const contour: BagContourSample[] = [];
  const sliceCount = 14;
  const minScanX = Math.max(0, Math.floor((bounds.bodyX0Frac - 0.02) * outW));
  const maxScanX = Math.min(outW - 1, Math.ceil((bounds.bodyX1Frac + 0.02) * outW));
  const startY = Math.min(outH - 2, Math.floor(adjPouchTop * outH));
  let bottomSolidY = outH - 1;
  for (let y = outH - 1; y > startY; y -= 1) {
    let rowHasSolid = false;
    for (let x = minScanX; x <= maxScanX; x += 2) {
      if (sData[(y * outW + x) * 4 + 3] > 60) {
        rowHasSolid = true;
        break;
      }
    }
    if (rowHasSolid) {
      bottomSolidY = y;
      break;
    }
  }
  const scanSpanY = Math.max(4, bottomSolidY - startY);
  for (let s = 0; s < sliceCount; s += 1) {
    const t = s / (sliceCount - 1);
    const y = Math.min(outH - 1, Math.round(startY + t * scanSpanY));
    let lx = -1;
    let rx = -1;
    for (let x = minScanX; x <= maxScanX; x += 1) {
      if (sData[(y * outW + x) * 4 + 3] > 72) {
        if (lx < 0) lx = x;
        rx = x;
      }
    }
    if (lx >= 0 && rx > lx + 4) {
      contour.push({
        yFrac: y / outH,
        leftXFrac: lx / outW,
        rightXFrac: rx / outW,
      });
    }
  }

  // Median-like dark/colored leather RGB sample inside center-lower pouch zone
  let lr = 0;
  let lg = 0;
  let lb = 0;
  let lCount = 0;
  const x0Sample = Math.round((bounds.bodyCenterXFrac - bounds.bodySpanFrac * 0.24) * outW);
  const x1Sample = Math.round((bounds.bodyCenterXFrac + bounds.bodySpanFrac * 0.24) * outW);
  const y0Sample = Math.round((adjPouchTop + (bottomSolidY / outH - adjPouchTop) * 0.28) * outH);
  const y1Sample = Math.round((adjPouchTop + (bottomSolidY / outH - adjPouchTop) * 0.8) * outH);
  for (let y = Math.max(0, y0Sample); y < Math.min(outH, y1Sample); y += 3) {
    for (let x = Math.max(0, x0Sample); x < Math.min(outW, x1Sample); x += 3) {
      const o = (y * outW + x) * 4;
      if (sData[o + 3] > 210) {
        const lum = 0.299 * sData[o] + 0.587 * sData[o + 1] + 0.114 * sData[o + 2];
        // Skip specular hardware highlights
        if (lum < 238) {
          lr += sData[o];
          lg += sData[o + 1];
          lb += sData[o + 2];
          lCount += 1;
        }
      }
    }
  }
  const [fbR, fbG, fbB] = parseHexRgb(variantHex);
  const leatherRgb: [number, number, number] =
    lCount > 12
      ? [Math.round(lr / lCount), Math.round(lg / lCount), Math.round(lb / lCount)]
      : [fbR, fbG, fbB];

  return {
    canvas: spriteCanvas,
    width: outW,
    height: outH,
    bodyX0Frac: bounds.bodyX0Frac,
    bodyX1Frac: bounds.bodyX1Frac,
    bodyCenterXFrac: bounds.bodyCenterXFrac,
    bodySpanFrac: bounds.bodySpanFrac,
    pouchTopYFrac: adjPouchTop,
    leftRingXFrac,
    rightRingXFrac,
    ringYFrac,
    handleApexXFrac,
    handleApexYFrac: Math.max(0.01, (handleApexYFrac * h - cropTopPx) / outH),
    keepsTopHandleArch,
    contour,
    leatherRgb,
  };
}

/**
 * Reusable buffer bundle that holds smoothed person segmentation alpha and lighting samples
 * with zero per-frame DOM/canvas allocation churn.
 */
export class MirrorCompositorBuffers {
  private maskCanvas: HTMLCanvasElement | null = null;
  private maskWorkCanvas: HTMLCanvasElement | null = null;
  private fxCanvas: HTMLCanvasElement | null = null;
  private armCanvas: HTMLCanvasElement | null = null;
  private sampleCanvas: HTMLCanvasElement | null = null;
  private smoothedAlpha: Float32Array | null = null;
  private maskImageData: ImageData | null = null;
  private hasMask = false;
  private lastSampleMs = 0;
  private cachedLight: AmbientLightSample = { luma: 128, warmth: 0 };

  public updateSegmentationMask(maskWidth: number, maskHeight: number, rawMask: Float32Array): void {
    if (typeof document === 'undefined' || maskWidth <= 0 || maskHeight <= 0) return;

    if (!this.maskWorkCanvas) {
      this.maskWorkCanvas = document.createElement('canvas');
    }
    if (this.maskWorkCanvas.width !== maskWidth || this.maskWorkCanvas.height !== maskHeight) {
      this.maskWorkCanvas.width = maskWidth;
      this.maskWorkCanvas.height = maskHeight;
      this.smoothedAlpha = new Float32Array(maskWidth * maskHeight);
      this.maskImageData = null;
    }

    const workCtx = this.maskWorkCanvas.getContext('2d');
    if (!workCtx || !this.smoothedAlpha) return;
    if (!this.maskImageData) {
      this.maskImageData = workCtx.createImageData(maskWidth, maskHeight);
    }

    const out = this.maskImageData.data;
    const prev = this.smoothedAlpha;
    const total = Math.min(rawMask.length, prev.length);

    for (let i = 0; i < total; i += 1) {
      const target = Math.max(0, Math.min(1, rawMask[i]));
      const blended = prev[i] + (target - prev[i]) * 0.42;
      prev[i] = blended;
      const alpha =
        blended <= 0.18 ? 0 : blended >= 0.72 ? 255 : Math.round(((blended - 0.18) / 0.54) * 255);
      const o = i * 4;
      out[o] = 255;
      out[o + 1] = 255;
      out[o + 2] = 255;
      out[o + 3] = alpha;
    }

    workCtx.putImageData(this.maskImageData, 0, 0);
    this.hasMask = true;
  }

  public clearMask(): void {
    this.hasMask = false;
  }

  public getStageMaskCanvas(
    stageW: number,
    stageH: number,
    coverRect: BoxRect
  ): HTMLCanvasElement | null {
    if (!this.hasMask || !this.maskWorkCanvas || typeof document === 'undefined') return null;

    const targetW = Math.max(64, Math.round(stageW * 0.5));
    const targetH = Math.max(48, Math.round(stageH * 0.5));
    if (!this.maskCanvas) {
      this.maskCanvas = document.createElement('canvas');
    }
    if (this.maskCanvas.width !== targetW || this.maskCanvas.height !== targetH) {
      this.maskCanvas.width = targetW;
      this.maskCanvas.height = targetH;
    }

    const mCtx = this.maskCanvas.getContext('2d');
    if (!mCtx) return null;
    mCtx.clearRect(0, 0, targetW, targetH);
    mCtx.save();
    mCtx.filter = 'blur(2.4px)';
    mCtx.translate(targetW, 0);
    mCtx.scale(-1, 1);
    const scaleX = targetW / Math.max(1, stageW);
    const scaleY = targetH / Math.max(1, stageH);
    mCtx.drawImage(
      this.maskWorkCanvas,
      coverRect.x * scaleX,
      coverRect.y * scaleY,
      coverRect.width * scaleX,
      coverRect.height * scaleY
    );
    mCtx.restore();
    return this.maskCanvas;
  }

  public getFxCanvas(stageW: number, stageH: number): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    if (!this.fxCanvas) this.fxCanvas = document.createElement('canvas');
    const w = Math.max(2, Math.round(stageW));
    const h = Math.max(2, Math.round(stageH));
    if (this.fxCanvas.width !== w || this.fxCanvas.height !== h) {
      this.fxCanvas.width = w;
      this.fxCanvas.height = h;
    }
    return this.fxCanvas;
  }

  public getArmCanvas(stageW: number, stageH: number): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    if (!this.armCanvas) this.armCanvas = document.createElement('canvas');
    const w = Math.max(2, Math.round(stageW));
    const h = Math.max(2, Math.round(stageH));
    if (this.armCanvas.width !== w || this.armCanvas.height !== h) {
      this.armCanvas.width = w;
      this.armCanvas.height = h;
    }
    return this.armCanvas;
  }

  public sampleTorsoLight(
    video: HTMLVideoElement,
    nowMs: number,
    anchorXPct = 50,
    anchorYPct = 55
  ): AmbientLightSample {
    if (nowMs - this.lastSampleMs < 180 || video.videoWidth <= 0 || typeof document === 'undefined') {
      return this.cachedLight;
    }
    this.lastSampleMs = nowMs;
    if (!this.sampleCanvas) {
      this.sampleCanvas = document.createElement('canvas');
      this.sampleCanvas.width = 24;
      this.sampleCanvas.height = 24;
    }
    const sCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sCtx) return this.cachedLight;
    try {
      sCtx.save();
      sCtx.translate(24, 0);
      sCtx.scale(-1, 1);
      sCtx.drawImage(video, 0, 0, 24, 24);
      sCtx.restore();

      const fullData = sCtx.getImageData(0, 0, 24, 24).data;
      let leftLuma = 0;
      let rightLuma = 0;
      let topLuma = 0;
      let botLuma = 0;
      let minFloor = 255;
      let maxCeil = 0;
      for (let y = 0; y < 24; y += 1) {
        for (let x = 0; x < 24; x += 1) {
          const o = (y * 24 + x) * 4;
          const lum = 0.299 * fullData[o] + 0.587 * fullData[o + 1] + 0.114 * fullData[o + 2];
          if (x < 12) leftLuma += lum;
          else rightLuma += lum;
          if (y < 12) topLuma += lum;
          else botLuma += lum;
          if (lum < minFloor) minFloor = lum;
          if (lum > maxCeil) maxCeil = lum;
        }
      }

      const sx = Math.max(0, Math.min(16, Math.round((anchorXPct / 100) * 24) - 4));
      const sy = Math.max(0, Math.min(16, Math.round((anchorYPct / 100) * 24) - 4));
      const data = sCtx.getImageData(sx, sy, 8, 8).data;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      const count = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
      }
      if (count > 0) {
        const rAvg = rSum / count;
        const gAvg = gSum / count;
        const bAvg = bSum / count;
        const quadPixels = 288;
        const avgL = leftLuma / quadPixels;
        const avgR = rightLuma / quadPixels;
        const avgT = topLuma / quadPixels;
        const avgB = botLuma / quadPixels;
        const lightDirX = Math.max(-1, Math.min(1, (avgR - avgL) / 48));
        const lightDirY = Math.max(-1, Math.min(0.2, (avgB - avgT) / 60 - 0.35));

        this.cachedLight = {
          luma: 0.299 * rAvg + 0.587 * gAvg + 0.114 * bAvg,
          warmth: rAvg - bAvg,
          lightDirX,
          lightDirY,
          blackFloor: minFloor,
          whiteCeiling: maxCeil,
          rgbAvg: [rAvg, gAvg, bAvg],
        };
      }
    } catch {
      // Keep previous sample
    }
    return this.cachedLight;
  }
}

export interface DrawTryOnLayerOptions {
  ctx: CanvasRenderingContext2D;
  stageW: number;
  stageH: number;
  anchor: ShoulderAnchorState;
  carryStyle: CarryStyle;
  anatomy: BagMirrorAnatomy;
  bagImg: HTMLImageElement;
  variantHex: string;
  ambientFilterCss: string;
  opacity?: number;
  sprite?: PreparedTryOnSprite | null;
  personMaskCanvas?: HTMLCanvasElement | null;
  fxCanvas?: HTMLCanvasElement | null;
}

/**
 * Draws a clean photographic contact shadow clipped strictly inside the wearer's silhouette mask
 * so bags integrate naturally onto clothing without casting halos onto the background wall.
 */
function drawGarmentContactShadow(input: {
  ctx: CanvasRenderingContext2D;
  stageW: number;
  stageH: number;
  shadowX: number;
  shadowY: number;
  radiusX: number;
  radiusY: number;
  rollRad: number;
  personMaskCanvas: HTMLCanvasElement | null;
  fxCanvas: HTMLCanvasElement | null;
}) {
  const { ctx, stageW, stageH, shadowX, shadowY, radiusX, radiusY, rollRad, personMaskCanvas, fxCanvas } =
    input;
  const paintShadow = (targetCtx: CanvasRenderingContext2D) => {
    targetCtx.save();
    targetCtx.fillStyle = 'rgba(17, 17, 17, 0.22)';
    targetCtx.filter = 'blur(11px)';
    targetCtx.beginPath();
    targetCtx.ellipse(
      shadowX,
      shadowY,
      Math.max(12, radiusX),
      Math.max(10, radiusY),
      rollRad,
      0,
      Math.PI * 2
    );
    targetCtx.fill();
    targetCtx.restore();
  };

  if (fxCanvas && personMaskCanvas) {
    const fxCtx = fxCanvas.getContext('2d');
    if (fxCtx) {
      fxCtx.clearRect(0, 0, stageW, stageH);
      paintShadow(fxCtx);
      fxCtx.save();
      fxCtx.globalCompositeOperation = 'destination-in';
      fxCtx.drawImage(personMaskCanvas, 0, 0, stageW, stageH);
      fxCtx.restore();
      ctx.drawImage(fxCanvas, 0, 0, stageW, stageH);
      return;
    }
  }
  paintShadow(ctx);
}

/**
 * Draws the prepared photographic bag sprite clipped with a subtle directional garment-wrap shadow
 * along its torso-facing perimeter via offscreen fxCanvas so flat studio lighting melts naturally
 * into dark or warm garments without touching the background video layer.
 */
function drawShadedBagSprite(input: {
  ctx: CanvasRenderingContext2D;
  fxCanvas: HTMLCanvasElement | null;
  stageW: number;
  stageH: number;
  srcImg: HTMLImageElement | HTMLCanvasElement;
  originX: number;
  originY: number;
  rollRad: number;
  yawScaleX: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  ambientFilterCss: string;
  torsoSideSign: number;
}) {
  const {
    ctx,
    fxCanvas,
    stageW,
    stageH,
    srcImg,
    originX,
    originY,
    rollRad,
    yawScaleX,
    dx,
    dy,
    dw,
    dh,
    ambientFilterCss,
    torsoSideSign,
  } = input;

  const fxCtx = fxCanvas?.getContext('2d');
  if (fxCanvas && fxCtx) {
    fxCtx.clearRect(0, 0, stageW, stageH);
    fxCtx.save();
    fxCtx.translate(originX, originY);
    fxCtx.rotate(rollRad);
    fxCtx.scale(yawScaleX, 1);

    fxCtx.save();
    fxCtx.filter = ambientFilterCss;
    fxCtx.drawImage(srcImg, dx, dy, dw, dh);
    fxCtx.restore();

    fxCtx.globalCompositeOperation = 'source-atop';
    const wrapGrad = fxCtx.createLinearGradient(
      torsoSideSign >= 0 ? dx : dx + dw,
      dy,
      torsoSideSign >= 0 ? dx + dw : dx,
      dy + dh
    );
    wrapGrad.addColorStop(0, 'rgba(12, 12, 14, 0.24)');
    wrapGrad.addColorStop(0.42, 'rgba(12, 12, 14, 0.04)');
    wrapGrad.addColorStop(1, 'rgba(12, 12, 14, 0.16)');
    fxCtx.fillStyle = wrapGrad;
    fxCtx.fillRect(dx, dy, dw, dh);
    fxCtx.restore();

    ctx.save();
    ctx.filter = 'drop-shadow(2px 7px 11px rgba(17, 17, 17, 0.24))';
    ctx.drawImage(fxCanvas, 0, 0, stageW, stageH);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(rollRad);
  ctx.scale(yawScaleX, 1);
  ctx.filter = `${ambientFilterCss} drop-shadow(2px 7px 11px rgba(17, 17, 17, 0.24))`;
  ctx.drawImage(srcImg, dx, dy, dw, dh);
  ctx.restore();
}

/**
 * Composites pure photographic bag sprites onto the live mirror stage with silhouette-masked garment
 * contact shadows and perspective yaw/roll calibration — never drawing synthetic 2D vector lines.
 */
export function drawTryOnBagLayer({
  ctx,
  stageW,
  stageH,
  anchor,
  carryStyle,
  anatomy,
  bagImg,
  ambientFilterCss,
  opacity = 1,
  sprite = null,
  personMaskCanvas = null,
  fxCanvas = null,
}: DrawTryOnLayerOptions): void {
  if (opacity <= 0.01) return;

  const srcImg: HTMLImageElement | HTMLCanvasElement = sprite?.canvas ?? bagImg;
  const natW = sprite ? sprite.width : bagImg.naturalWidth || bagImg.width;
  const natH = sprite ? sprite.height : bagImg.naturalHeight || bagImg.height;
  if (natW <= 0 || natH <= 0 || stageW <= 0 || stageH <= 0) return;

  const bodyCenterFrac = sprite?.bodyCenterXFrac ?? 0.5;
  const bodySpanFrac = Math.max(0.45, sprite?.bodySpanFrac ?? anatomy.bodySpanFrac);
  const targetBodyPx = (anchor.bagWidthPct / 100) * stageW;
  const fullDrawW = Math.min(stageW * 0.42, targetBodyPx / bodySpanFrac);

  const yawScaleX = Math.max(0.76, Math.cos((anchor.yawDeg * Math.PI) / 180));
  const rollRad = (anchor.rollDeg * Math.PI) / 180;
  const torsoSideSign = anchor.anchorXPct >= 50 ? 1 : -1;
  const bottomPad = 12;

  ctx.save();
  ctx.globalAlpha = opacity;

  if (carryStyle === 'crossbody') {
    const pouchDrawW = fullDrawW;
    const pouchDrawH = pouchDrawW * (natH / natW);
    const imgOffsetX = -bodyCenterFrac * pouchDrawW;
    const centerShiftY = sprite?.keepsTopHandleArch
      ? -((sprite.pouchTopYFrac + 0.24) * pouchDrawH)
      : -(pouchDrawH * 0.45);
    const maxAnchorY = stageH - bottomPad - (pouchDrawH + centerShiftY);
    const anchorPxX = (anchor.anchorXPct / 100) * stageW;
    const anchorPxY = Math.min(maxAnchorY, (anchor.anchorYPct / 100) * stageH);

    drawGarmentContactShadow({
      ctx,
      stageW,
      stageH,
      shadowX: anchorPxX + 4,
      shadowY: anchorPxY + pouchDrawH * 0.12,
      radiusX: targetBodyPx * 0.44,
      radiusY: pouchDrawH * 0.3,
      rollRad,
      personMaskCanvas,
      fxCanvas,
    });

    drawShadedBagSprite({
      ctx,
      fxCanvas,
      stageW,
      stageH,
      srcImg,
      originX: anchorPxX,
      originY: anchorPxY,
      rollRad,
      yawScaleX,
      dx: imgOffsetX,
      dy: centerShiftY,
      dw: pouchDrawW,
      dh: pouchDrawH,
      ambientFilterCss,
      torsoSideSign,
    });
  } else if (carryStyle === 'shoulder') {
    const rawH = fullDrawW * (natH / natW);
    const heightScale = Math.min(1, (stageH * 0.68) / Math.max(1, rawH));
    const drawW = fullDrawW * heightScale;
    const drawH = rawH * heightScale;
    const apexX = (anchor.anchorXPct / 100) * stageW;
    const shoulderApexY = (anchor.anchorYPct / 100) * stageH;
    const handleCenterFracX = sprite?.handleApexXFrac ?? bodyCenterFrac;
    const handleTopFracY = sprite?.handleApexYFrac ?? 0.03;

    if (sprite?.keepsTopHandleArch) {
      const topRelY = -((sprite.pouchTopYFrac + 0.2) * drawH);
      const maxCrookY = stageH - bottomPad - (drawH + topRelY);
      const crookDropY = Math.min(maxCrookY, shoulderApexY + Math.max(drawH * 0.88, stageH * 0.2));
      drawGarmentContactShadow({
        ctx,
        stageW,
        stageH,
        shadowX: apexX + 3,
        shadowY: crookDropY + drawH * 0.1,
        radiusX: targetBodyPx * 0.42,
        radiusY: drawH * 0.28,
        rollRad,
        personMaskCanvas,
        fxCanvas,
      });

      drawShadedBagSprite({
        ctx,
        fxCanvas,
        stageW,
        stageH,
        srcImg,
        originX: apexX,
        originY: crookDropY,
        rollRad,
        yawScaleX,
        dx: -bodyCenterFrac * drawW,
        dy: topRelY,
        dw: drawW,
        dh: drawH,
        ambientFilterCss,
        torsoSideSign,
      });
    } else {
      const topRelY = -(handleTopFracY * drawH + drawH * 0.02);
      const clampedApexY = Math.min(stageH - bottomPad - (drawH + topRelY), shoulderApexY);
      drawGarmentContactShadow({
        ctx,
        stageW,
        stageH,
        shadowX: apexX + 3,
        shadowY: clampedApexY + drawH * 0.62,
        radiusX: targetBodyPx * 0.42,
        radiusY: drawH * 0.26,
        rollRad,
        personMaskCanvas,
        fxCanvas,
      });

      drawShadedBagSprite({
        ctx,
        fxCanvas,
        stageW,
        stageH,
        srcImg,
        originX: apexX,
        originY: clampedApexY,
        rollRad,
        yawScaleX,
        dx: -handleCenterFracX * drawW,
        dy: topRelY,
        dw: drawW,
        dh: drawH,
        ambientFilterCss,
        torsoSideSign,
      });
    }
  } else {
    // Hand carry: natural top handle / cropped studio grip anchored directly beneath the tracked hand
    const rawH = fullDrawW * (natH / natW);
    const heightScale = Math.min(1, (stageH * 0.56) / Math.max(1, rawH));
    const drawW = fullDrawW * heightScale;
    const drawH = rawH * heightScale;
    const gripX = (anchor.anchorXPct / 100) * stageW;
    const rawGripY = (anchor.anchorYPct / 100) * stageH;
    const handleCenterFracX = sprite?.handleApexXFrac ?? bodyCenterFrac;
    const handleTopFracY = sprite?.handleApexYFrac ?? 0.03;
    const topRelY = -(handleTopFracY * drawH + drawH * 0.025);
    const maxGripY = stageH - bottomPad - (drawH + topRelY);
    const gripY = Math.min(maxGripY, Math.max(stageH * 0.24, rawGripY));

    drawGarmentContactShadow({
      ctx,
      stageW,
      stageH,
      shadowX: gripX + 2,
      shadowY: gripY + drawH * 0.55,
      radiusX: targetBodyPx * 0.38,
      radiusY: drawH * 0.25,
      rollRad,
      personMaskCanvas,
      fxCanvas,
    });

    drawShadedBagSprite({
      ctx,
      fxCanvas,
      stageW,
      stageH,
      srcImg,
      originX: gripX,
      originY: gripY,
      rollRad,
      yawScaleX,
      dx: -handleCenterFracX * drawW,
      dy: topRelY,
      dw: drawW,
      dh: drawH,
      ambientFilterCss,
      torsoSideSign,
    });
  }

  ctx.restore();
}

export interface ComposeLiveMirrorOptions {
  ctx: CanvasRenderingContext2D;
  video: HTMLVideoElement;
  stageW: number;
  stageH: number;
  anchor: ShoulderAnchorState;
  carryStyle: CarryStyle;
  carrySide?: CarrySide;
  lightingMood: LightingMoodId;
  buffers: MirrorCompositorBuffers;
  hasSegmentationMask: boolean;
  nowMs: number;
  webGLBagRenderer: MirrorWebGLBagRenderer | null;
}

/**
 * Renders one synchronized live-mirror frame (mirrored camera feed + room lighting balance +
 * real 3D WebGL handbag rendered with 3D torso/shoulder/arm depth-buffer occlusion & shadows).
 * Never falls back to 2D PNG cutouts or flat sprites.
 */
export function composeLiveMirrorFrame({
  ctx,
  video,
  stageW,
  stageH,
  anchor,
  carryStyle,
  carrySide = 'right',
  lightingMood,
  buffers,
  hasSegmentationMask,
  nowMs,
  webGLBagRenderer,
}: ComposeLiveMirrorOptions): void {
  if (stageW <= 0 || stageH <= 0 || video.videoWidth <= 0 || video.videoHeight <= 0) return;

  const moodSpec = LIGHTING_MOODS[lightingMood];
  const coverRect = computeMediaStageRect(video.videoWidth, video.videoHeight, stageW, stageH, 'cover');

  ctx.clearRect(0, 0, stageW, stageH);

  // 1. Mirrored live camera feed graded to selected boutique light
  ctx.save();
  ctx.filter = moodSpec.mirrorFilterCss;
  ctx.translate(stageW, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, coverRect.x, coverRect.y, coverRect.width, coverRect.height);
  ctx.restore();

  if (!shouldRenderMirrorBag(anchor) || !webGLBagRenderer || !webGLBagRenderer.getActiveAsset()) {
    return;
  }

  // 2. Real-time room directional & exposure lighting estimate around torso
  const ambientSample = buffers.sampleTorsoLight(
    video,
    nowMs,
    anchor.anchorXPct,
    anchor.anchorYPct
  );
  const roomLight = computeRoomLightResponse(ambientSample, lightingMood);

  // 3. Optional subtle silhouette-clipped garment contact shadow beneath bag body
  const personMaskCanvas = hasSegmentationMask
    ? buffers.getStageMaskCanvas(stageW, stageH, coverRect)
    : null;
  const fxCanvas = buffers.getFxCanvas(stageW, stageH);

  // 4. Genuine 3D WebGL pass (includes hardware depth-buffer occlusion for torso/shoulder/arm)
  const webGLOutput = webGLBagRenderer.renderFrame({
    stageW,
    stageH,
    carryStyle,
    carrySide,
    anchor,
    lightResponse: roomLight,
  });

  if (!webGLOutput) return;

  if (personMaskCanvas && fxCanvas) {
    const targetBodyPx = (anchor.bagWidthPct / 100) * stageW;
    const bagCenterX = (anchor.anchorXPct / 100) * stageW;
    const bagCenterY =
      (anchor.anchorYPct / 100) * stageH +
      (carryStyle === 'shoulder' ? targetBodyPx * 0.92 : targetBodyPx * 0.85);
    drawGarmentContactShadow({
      ctx,
      stageW,
      stageH,
      shadowX: bagCenterX + roomLight.shadowOffsetX * 0.7,
      shadowY: bagCenterY + roomLight.shadowOffsetY * 0.7,
      radiusX: targetBodyPx * 0.44,
      radiusY: targetBodyPx * 0.34,
      rollRad: (anchor.rollDeg * Math.PI) / 180,
      personMaskCanvas,
      fxCanvas,
    });
  }

  ctx.save();
  ctx.globalAlpha = anchor.bagRevealAlpha;
  ctx.filter = roomLight.compositeFilterCss;
  ctx.drawImage(webGLOutput.canvas, 0, 0, stageW, stageH);
  ctx.restore();
}
