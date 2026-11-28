/**
 * Build-time HTML composition. Pages stay plain HTML files; shared chrome is
 * inlined when Vite builds or serves them.
 *
 *   <!-- @include header -->           → src/partials/header.html
 *   <!-- @render seriesNav -->         → output of renderers.seriesNav()
 *   <html data-page="shop">            → {{current:shop}} in partials becomes aria-current="page"
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderers } from './renderers.js';

export function partials({ dir }) {
  function compose(source, page, depth = 0) {
    if (depth > 5) throw new Error('Partial include depth exceeded');
    return source
      .replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
        compose(readFileSync(path.join(dir, `${name}.html`), 'utf8'), page, depth + 1))
      .replace(/<!--\s*@render\s+([\w-]+)\s*-->/g, (_, name) => {
        if (!renderers[name]) throw new Error(`Unknown renderer "${name}"`);
        return renderers[name]();
      })
      .replace(/\{\{current:([\w-]+)\}\}/g, (_, key) => (key === page ? 'aria-current="page"' : ''));
  }

  return {
    name: 'pabe-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = html.match(/<html[^>]*data-page="([\w-]+)"/)?.[1] ?? '';
        return compose(html, page);
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir) || file.includes(`${path.sep}src${path.sep}data${path.sep}`)) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}
