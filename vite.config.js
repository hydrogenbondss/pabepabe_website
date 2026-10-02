import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { partials } from './build/partials.js';
import { handleShopChatRequest } from './server/shop-chat.js';

const root = path.resolve(import.meta.dirname, 'src');
const pages = Object.fromEntries(
  readdirSync(root)
    .filter(f => f.endsWith('.html'))
    .map(f => [f.replace('.html', ''), path.join(root, f)]),
);

function readBody(req, limit = 20_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let failed = false;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) {
        failed = true;
        reject(new Error('body'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!failed) resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', err => {
      if (!failed) reject(err);
    });
  });
}

/* Same /api/chat path the Vercel function serves, so the key stays off the page. */
function shopChatApi() {
  const attach = server => {
    server.middlewares.use('/api/chat', async (req, res) => {
      const send = (status, body) => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(body));
      };
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        send(405, { error: 'method' });
        return;
      }
      try {
        const raw = await readBody(req);
        const result = await handleShopChatRequest(raw ? JSON.parse(raw) : {});
        send(result.status, result.body);
      } catch {
        send(400, { error: 'bad-request' });
      }
    });
  };
  return {
    name: 'shop-chat-api',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig({
  root,
  publicDir: path.resolve(import.meta.dirname, 'public'),
  plugins: [shopChatApi(), partials({ dir: path.join(root, 'partials') })],
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    /* hashed bundles live apart from public/assets so only they are immutable */
    assetsDir: 'build',
    rollupOptions: { input: pages },
    assetsInlineLimit: 0,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    root: import.meta.dirname,
    include: ['tests/unit/**/*.test.js'],
    environment: 'jsdom',
  },
});
