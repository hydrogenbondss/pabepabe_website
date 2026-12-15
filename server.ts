import express, { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { parseTryOnApiError } from './src/utils/tryOnError';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');
const DIST_ROOT = path.resolve(process.cwd(), 'dist');

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_CARRY_STYLES = new Set(['crossbody', 'shoulder', 'hand']);
const VALID_CARRY_SIDES = new Set(['left', 'right']);
const LIGHTING_PROMPT_BY_MOOD: Record<string, string> = {
  daylight: 'soft natural boutique daylight',
  warm: 'warm late-afternoon golden sunlight',
  gallery: 'clean architectural overhead gallery lighting',
  dusk: 'quiet low-key evening ambient lighting',
};
const ALLOWED_ASPECT_RATIOS = new Set([
  '1:1',
  '2:3',
  '3:2',
  '3:4',
  '4:3',
  '4:5',
  '5:4',
  '9:16',
  '16:9',
]);

function getMimeFromExt(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function buildTryOnPrompt(input: {
  bagName: string;
  colorName: string;
  dimensions: string;
  carryStyle: string;
  carrySide: 'left' | 'right';
  lightingHint?: string;
}): string {
  const nums = input.dimensions
    .replace(/×/g, 'x')
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
  const maxDimCm = nums && nums.length >= 2 ? Math.max(nums[0], nums[1]) : 26;
  const approxTorsoPct = Math.max(20, Math.min(95, Math.round((maxDimCm / 44) * 100)));
  const isMini = maxDimCm <= 22;

  const scaleCalibration = isMini
    ? `STRICT PETITE SCALE: This is a compact MINI handbag (~${Math.round(maxDimCm)} cm wide — only ~${approxTorsoPct}% of an adult’s ~44 cm shoulder width, roughly 2× the width of a human palm). Keep it genuinely small and petite; never enlarge it to medium-tote size.`
    : `Scale strictly true-to-life (~${Math.round(maxDimCm)} cm across, roughly ${approxTorsoPct}% of an adult’s ~44 cm shoulder width and calibrated against ~9 cm palm width).`;

  const viewerSideLabel = input.carrySide === 'left' ? 'left side of the frame' : 'right side of the frame';
  const oppSideLabel = input.carrySide === 'left' ? 'right collarbone/shoulder' : 'left collarbone/shoulder';

  const placementText =
    input.carryStyle === 'shoulder'
      ? `slung naturally over the shoulder on the ${viewerSideLabel} so the leather strap wraps physically over the shoulder seam, disappears behind the back of the shoulder/collar, and the bag rests tucked comfortably under the upper arm beside the ribs/waist`
      : input.carryStyle === 'hand'
      ? `held naturally in the wearer’s fingers on the ${viewerSideLabel} by the exact rounded top handle arch from Image 2 (never alter handle thickness, arch height, curvature, or knotted side strap hardware) visibly beside the torso/arm`
      : `worn naturally crossbody: the leather strap passes over the ${oppSideLabel} seam, disappears behind the collar/neck, sweeps diagonally across the torso fabric with subtle weight tension and soft garment shadow, and meets the bag resting snug at the hip or upper waist on the ${viewerSideLabel}`;

  return [
    'Photorealistically edit Image 1 (the person in their real outfit and setting) so they are physically wearing and carrying the exact handbag shown in Image 2.',
    `Bag specification: ${input.bagName} in ${input.colorName}, physical dimensions ${input.dimensions}. ${scaleCalibration}`,
    `Carrying pose: ${placementText}. Ensure 100% of the handbag body, hardware, and strap remain cleanly visible inside the frame of Image 1 (if Image 1 is a chest-up or waist-cropped webcam view, wear the bag slightly higher against the side ribs/upper arm so the full bag is clearly visible rather than cut off below the bottom edge).`,
    'Critical realism rules: Preserve 100% of the bag’s silhouette, top-handle arch curvature, strap drop proportions, knotted side lanyard, hardware lock, leather finish, and exact colorway from Image 2. Never redesign the handles, shrink/stretch the arch height, paste a flat studio cutout, or hover the bag above clothing. Physically integrate the strap beneath fabric collars, sleeves, or hair where occluded; compress subtle natural folds in the wearer’s shirt/jacket beneath strap pressure; overlap the wearer’s arm or hand naturally where appropriate; and cast authentic directional contact shadows onto garments directly beneath the bag and strap.',
    `Keep 100% of the person’s identity, face, pose, clothing prints/graphics, and original room environment from Image 1 unchanged (only adjust natural drape where worn). Match ${input.lightingHint || 'the camera lighting'}, color temperature, camera focus blur, leather grain, and brushed metallic sheen from Image 2. Return a single seamless photograph with zero borders, overlays, or text.`,
  ].join(' ');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.post('/api/try-on', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Please select a billing-enabled API key in Settings > Secrets.',
        });
      }

      const {
        personImageBase64,
        personMimeType = 'image/jpeg',
        bagImagePath,
        bagName,
        colorName,
        dimensions,
        carryStyle = 'crossbody',
        carrySide = 'right',
        aspectRatio = '3:4',
        lightingMood = 'daylight',
      } = req.body ?? {};

      if (
        typeof personImageBase64 !== 'string' ||
        personImageBase64.length < 100 ||
        personImageBase64.length > 12_000_000
      ) {
        return res.status(400).json({ error: 'Please capture or upload a clear portrait photo.' });
      }

      if (typeof personMimeType !== 'string' || !ALLOWED_IMAGE_MIMES.has(personMimeType)) {
        return res.status(400).json({ error: 'Unsupported photo format. Use JPEG, PNG, or WebP.' });
      }

      if (typeof bagImagePath !== 'string' || !bagImagePath.startsWith('/')) {
        return res.status(400).json({ error: 'Invalid bag reference image path.' });
      }

      const cleanRelPath = bagImagePath.split('?')[0].split('#')[0].replace(/^\/+/, '');
      const resolvedBagPath = path.resolve(PUBLIC_ROOT, cleanRelPath);
      if (
        resolvedBagPath !== PUBLIC_ROOT &&
        !resolvedBagPath.startsWith(PUBLIC_ROOT + path.sep)
      ) {
        return res.status(403).json({ error: 'Invalid bag asset location.' });
      }

      let bagBuffer: Buffer;
      try {
        bagBuffer = await fs.readFile(resolvedBagPath);
      } catch {
        return res.status(404).json({ error: 'Bag studio photograph could not be found.' });
      }

      const cleanedPersonBase64 = personImageBase64.replace(/^data:image\/[a-z+]+;base64,/i, '');
      const safeBagName =
        typeof bagName === 'string' && bagName.trim() ? bagName.trim().slice(0, 80) : 'PabePabe Bag';
      const safeColorName =
        typeof colorName === 'string' && colorName.trim()
          ? colorName.trim().slice(0, 60)
          : 'Leather';
      const safeDimensions =
        typeof dimensions === 'string' && dimensions.trim()
          ? dimensions.trim().slice(0, 40)
          : 'Standard size';
      const safeCarryStyle =
        typeof carryStyle === 'string' && VALID_CARRY_STYLES.has(carryStyle)
          ? carryStyle
          : 'crossbody';
      const safeCarrySide: 'left' | 'right' =
        typeof carrySide === 'string' && VALID_CARRY_SIDES.has(carrySide)
          ? (carrySide as 'left' | 'right')
          : 'right';
      const safeAspectRatio =
        typeof aspectRatio === 'string' && ALLOWED_ASPECT_RATIOS.has(aspectRatio)
          ? aspectRatio
          : '3:4';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanedPersonBase64,
                mimeType: personMimeType,
              },
            },
            {
              inlineData: {
                data: bagBuffer.toString('base64'),
                mimeType: getMimeFromExt(resolvedBagPath),
              },
            },
            {
              text: buildTryOnPrompt({
                bagName: safeBagName,
                colorName: safeColorName,
                dimensions: safeDimensions,
                carryStyle: safeCarryStyle,
                carrySide: safeCarrySide,
                lightingHint:
                  typeof lightingMood === 'string'
                    ? LIGHTING_PROMPT_BY_MOOD[lightingMood]
                    : undefined,
              }),
            },
          ],
        },
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MINIMAL,
          },
          imageConfig: {
            aspectRatio: safeAspectRatio,
            imageSize: '1K',
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      let resultDataUrl: string | null = null;
      let modelNote = '';

      for (const part of parts) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          resultDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
        if (part.text) {
          modelNote = part.text;
        }
      }

      if (!resultDataUrl) {
        return res.status(502).json({
          error:
            modelNote ||
            'The try-on model did not return an edited image. Please try another clearly lit half-body or full-body photo.',
        });
      }

      return res.json({ imageUrl: resultDataUrl });
    } catch (err: unknown) {
      const parsed = parseTryOnApiError(err);
      return res.status(parsed.status).json({ error: parsed.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_ROOT, { maxAge: '1d' }));
    app.use('/{*splat}', (_req, res) => {
      res.sendFile(path.join(DIST_ROOT, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PabePabe server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
