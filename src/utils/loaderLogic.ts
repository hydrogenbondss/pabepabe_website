export function shouldSkipPreloader(search: string, reducedMotion: boolean): boolean {
  if (reducedMotion) return true;
  try {
    const params = new URLSearchParams(search);
    if (params.get('autostart') === '1' || params.get('notfound') === '1') {
      return true;
    }
  } catch {
    // Ignore malformed search query
  }
  return false;
}

export function computePreloaderPercent(loadedAssets: number, totalAssets: number): number {
  if (totalAssets <= 0) return 100;
  const clamped = Math.max(0, Math.min(loadedAssets, totalAssets));
  return Math.round((clamped / totalAssets) * 100);
}
