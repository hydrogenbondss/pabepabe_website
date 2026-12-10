import express, { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { parseTryOnApiError } from './src/utils/tryOnError';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');
const DIST_ROOT = path.resolve(process.cwd(), 'dist');

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_CARRY_STYLES = new Set(['crossbody', 'shoulder', 'hand']);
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
}): string {
  const placementText =
    input.carryStyle === 'shoulder'
      ? 'slung naturally over one shoulder so the leather strap wraps physically over the shoulder seam, disappears behind the back of the shoulder, and the bag rests tucked comfortably under the upper arm beside the ribs/hip'
      : input.carryStyle === 'hand'
      ? 'held naturally in the wearer’s hand by the top handle or resting casually from the forearm at relaxed arm-length beside the hip'
      : 'worn naturally crossbody across the chest and torso so the leather strap passes over the far shoulder and wraps diagonally behind the neck/collar while the bag body rests snug against the side hip';

  return [
    'Photorealistically edit Image 1 (the person in their real outfit and setting) so they are physically wearing and carrying the exact handbag shown in Image 2.',
    `Bag specification: ${input.bagName} in ${input.colorName}, physical dimensions ${input.dimensions} (use ~44 cm human shoulder width as scale reference).`,
    `Carrying pose: ${placementText}.`,
    'Critical realism rules: Never paste a flat studio cutout or hover the bag above clothing. Weave the leather strap naturally behind collars, hair, or sleeves where occluded; press subtle fabric wrinkles beneath strap weight; allow the wearer’s arm or hand to naturally overlap where appropriate; and cast soft contact shadows onto the garment directly under the bag and strap.',
    'Preserve 100% of the person’s face, expression, hair, skin tone, outfit details, and original room background from Image 1. Match camera lighting, color temperature, lens blur, leather grain, and metallic hardware sheen from Image 2. Return a single seamless photograph with zero borders or text.',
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
        aspectRatio = '3:4',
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
              }),
            },
          ],
        },
        config: {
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
