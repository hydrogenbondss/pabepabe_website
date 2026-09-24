import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { partials } from './build/partials.js';

const root = path.resolve(import.meta.dirname, 'src');
const pages = Object.fromEntries(
  readdirSync(root)
    .filter(f => f.endsWith('.html'))
    .map(f => [f.replace('.html', ''), path.join(root, f)]),
);

export default defineConfig({
  root,
  publicDir: path.resolve(import.meta.dirname, 'public'),
  plugins: [partials({ dir: path.join(root, 'partials') })],
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    /* hashed bundles live apart from public/assets so only they are immutable */
    assetsDir: 'build',
    rollupOptions: { input: pages },
    assetsInlineLimit: 0,
  },
  server: { port: 5173 },
  preview: { host: '127.0.0.1', port: 4631, strictPort: true },
  test: {
    root: import.meta.dirname,
    include: ['tests/unit/**/*.test.js'],
    environment: 'jsdom',
  },
});
