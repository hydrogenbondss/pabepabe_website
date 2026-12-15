import express from 'express';
import path from 'node:path';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DIST_ROOT = path.resolve(process.cwd(), 'dist');

/**
 * PabePabe's live fitting mirror is entirely browser-side:
 * getUserMedia, MediaPipe pose/segmentation, and Three.js rendering all run
 * on the customer's device. This server deliberately exposes no photo,
 * snapshot, upload, or Gemini try-on endpoint.
 */
async function startServer() {
  const app = express();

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
