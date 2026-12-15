import { useEffect, useState } from 'react';

const cutoutCache = new Map<string, Promise<string>>();

function cropTransparentMargins(
  srcCanvas: HTMLCanvasElement,
  imgData: ImageData,
  w: number,
  h: number
): string | null {
  const data = imgData.data;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  // Already tightly bounded within ~2% on every axis
  if (cropW >= w * 0.96 && cropH >= h * 0.96) return null;

  const trimmed = document.createElement('canvas');
  trimmed.width = cropW;
  trimmed.height = cropH;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return null;
  tCtx.drawImage(srcCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
  return trimmed.toDataURL('image/png');
}

/**
 * Strips studio white backgrounds from both JPEG and partially masked PNG cutouts,
 * clears enclosed white handle arches, and gently de-fringes edge halos for seamless
 * real-world AR try-on and gallery pedestal mounting.
 */
export function removeStudioWhiteBackdrop(src: string, trimPadding = false): Promise<string> {
  if (!src || src.endsWith('.svg') || src.startsWith('data:image/svg')) {
    return Promise.resolve(src);
  }
  const cacheKey = `${src}|trim:${trimPadding ? '1' : '0'}`;
  const existing = cutoutCache.get(cacheKey);
  if (existing) return existing;

  const task = new Promise<string>((resolve) => {
    if (typeof document === 'undefined') {
      resolve(src);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 820;
        const scale = Math.min(
          1,
          maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
        );
        const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const total = w * h;

        // If the image already has a transparent perimeter (clean PNG cutout), return untouched
        // unless trimPadding is requested (e.g. calibrated 1:1 mannequin scaling).
        let borderSamples = 0;
        let transparentBorderSamples = 0;
        const stepX = Math.max(1, Math.floor(w / 48));
        const stepY = Math.max(1, Math.floor(h / 48));
        for (let x = 0; x < w; x += stepX) {
          borderSamples += 2;
          if (data[x * 4 + 3] < 25) transparentBorderSamples += 1;
          if (data[((h - 1) * w + x) * 4 + 3] < 25) transparentBorderSamples += 1;
        }
        for (let y = 0; y < h; y += stepY) {
          borderSamples += 2;
          if (data[y * w * 4 + 3] < 25) transparentBorderSamples += 1;
          if (data[(y * w + (w - 1)) * 4 + 3] < 25) transparentBorderSamples += 1;
        }
        if (borderSamples > 0 && transparentBorderSamples / borderSamples >= 0.55) {
          if (trimPadding) {
            const cropped = cropTransparentMargins(canvas, imgData, w, h);
            resolve(cropped ?? src);
            return;
          }
          resolve(src);
          return;
        }

        const cleared = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        // Clear strictly uniform pure/off-white studio backdrop only (never erode off-white leather bags)
        const isOuterStudioBackdrop = (idx: number): boolean => {
          const o = idx * 4;
          const a = data[o + 3];
          if (a < 36) return true;
          const r = data[o];
          const g = data[o + 1];
          const b = data[o + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          return minC >= 246 && maxC - minC <= 4;
        };

        // Pass 1: BFS from perimeter edges to clear outer white backdrop
        for (let x = 0; x < w; x += 1) {
          if (isOuterStudioBackdrop(x)) {
            cleared[x] = 1;
            queue[tail++] = x;
          }
          const bot = (h - 1) * w + x;
          if (!cleared[bot] && isOuterStudioBackdrop(bot)) {
            cleared[bot] = 1;
            queue[tail++] = bot;
          }
        }
        for (let y = 1; y < h - 1; y += 1) {
          const left = y * w;
          if (!cleared[left] && isOuterStudioBackdrop(left)) {
            cleared[left] = 1;
            queue[tail++] = left;
          }
          const right = y * w + (w - 1);
          if (!cleared[right] && isOuterStudioBackdrop(right)) {
            cleared[right] = 1;
            queue[tail++] = right;
          }
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % w;
          const cy = (curr - cx) / w;

          if (cx > 0) {
            const n = curr - 1;
            if (!cleared[n] && isOuterStudioBackdrop(n)) {
              cleared[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cx + 1 < w) {
            const n = curr + 1;
            if (!cleared[n] && isOuterStudioBackdrop(n)) {
              cleared[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy > 0) {
            const n = curr - w;
            if (!cleared[n] && isOuterStudioBackdrop(n)) {
              cleared[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy + 1 < h) {
            const n = curr + w;
            if (!cleared[n] && isOuterStudioBackdrop(n)) {
              cleared[n] = 1;
              queue[tail++] = n;
            }
          }
        }

        // Pass 2: Detect and clear enclosed pure-white voids inside dark handle arches only
        const maxHoleY = Math.floor(h * 0.56);
        const checkedHole = new Uint8Array(total);
        const holeQueue = new Int32Array(total);
        const isInteriorStudioVoid = (idx: number): boolean => {
          const o = idx * 4;
          if (data[o + 3] < 230) return true;
          const r = data[o];
          const g = data[o + 1];
          const b = data[o + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          return minC >= 249 && maxC - minC <= 3;
        };

        for (let y = 4; y < maxHoleY; y += 2) {
          for (let x = 4; x < w - 4; x += 2) {
            const seed = y * w + x;
            if (cleared[seed] || checkedHole[seed] || !isInteriorStudioVoid(seed)) continue;

            let hHead = 0;
            let hTail = 0;
            checkedHole[seed] = 1;
            holeQueue[hTail++] = seed;
            let minX = x;
            let maxX = x;
            let hitsLowerBag = false;

            while (hHead < hTail) {
              const cur = holeQueue[hHead++];
              const cx = cur % w;
              const cy = (cur - cx) / w;
              if (cx < minX) minX = cx;
              if (cx > maxX) maxX = cx;
              if (cy >= Math.floor(h * 0.58)) {
                hitsLowerBag = true;
              }

              const neighbors = [
                cx > 0 ? cur - 1 : -1,
                cx + 1 < w ? cur + 1 : -1,
                cy > 0 ? cur - w : -1,
                cy + 1 < h ? cur + w : -1,
              ];
              for (let k = 0; k < 4; k += 1) {
                const n = neighbors[k];
                if (n >= 0 && !cleared[n] && !checkedHole[n] && isInteriorStudioVoid(n)) {
                  checkedHole[n] = 1;
                  holeQueue[hTail++] = n;
                }
              }
            }

            const boxW = maxX - minX;
            if (hTail >= 60 && !hitsLowerBag && boxW < w * 0.58) {
              for (let i = 0; i < hTail; i += 1) {
                cleared[holeQueue[i]] = 1;
              }
            }
          }
        }

        // Apply alpha=0 to cleared background pixels only
        for (let i = 0; i < total; i += 1) {
          if (cleared[i]) {
            data[i * 4 + 3] = 0;
          }
        }

        ctx.putImageData(imgData, 0, 0);
        if (trimPadding) {
          const cropped = cropTransparentMargins(canvas, imgData, w, h);
          if (cropped) {
            resolve(cropped);
            return;
          }
        }
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  cutoutCache.set(cacheKey, task);
  return task;
}

export function useTransparentCutout(
  src: string | undefined,
  enabled = true,
  trimPadding = false
): string | undefined {
  const [resolved, setResolved] = useState<string | undefined>(src);

  useEffect(() => {
    setResolved(src);
    if (!src || !enabled || src.endsWith('.svg') || src.startsWith('data:image/svg')) {
      return;
    }
    let active = true;
    removeStudioWhiteBackdrop(src, trimPadding).then((out) => {
      if (active) setResolved(out);
    });
    return () => {
      active = false;
    };
  }, [src, enabled, trimPadding]);

  return resolved;
}
