export type AppPageRoute = 'shop' | 'stories' | 'about' | '404';

export interface ResolvedRoute {
  page: AppPageRoute;
  sectionHash?: string;
  productHandle?: string;
}

const KNOWN_SHOP_PATHS = new Set([
  '',
  '/',
  '/index.html',
  '/bags',
  '/collections',
]);

/**
 * Resolves a browser URL pathname + search string to one of PabePabe®'s
 * store views ('shop', 'stories', 'about', custom '404', or direct /bags/:handle PDP).
 */
export function resolveStoreRoute(
  pathname: string,
  search = '',
  knownProductHandles?: Set<string>
): ResolvedRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const lower = normalized.toLowerCase();

  try {
    const params = new URLSearchParams(search);
    if (params.get('notfound') === '1' || params.get('404') === '1') {
      return { page: '404' };
    }
  } catch {
    // Ignore malformed query string
  }

  if (lower === '/about') {
    return { page: 'about' };
  }
  if (lower === '/stories' || lower === '/art-stories') {
    return { page: 'stories' };
  }
  if (lower.startsWith('/bags/')) {
    const rawHandle = lower.slice('/bags/'.length).trim();
    if (
      rawHandle &&
      !rawHandle.includes('/') &&
      (!knownProductHandles || knownProductHandles.has(rawHandle))
    ) {
      return { page: 'shop', productHandle: rawHandle };
    }
    return { page: '404' };
  }
  if (KNOWN_SHOP_PATHS.has(lower)) {
    if (lower === '/bags' || lower === '/collections') {
      return { page: 'shop', sectionHash: '#collections' };
    }
    return { page: 'shop' };
  }

  return { page: '404' };
}
