import express from 'express';
import path from 'node:path';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DIST_ROOT = path.resolve(process.cwd(), 'dist');

/**
 * This Express process serves the local Vite development build and the
 * production static bundle. Production photo try-on endpoints are Vercel
 * Functions under /api; use Vercel's local development runtime to exercise
 * those endpoints. Never expose the FASHN API key to browser code.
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
