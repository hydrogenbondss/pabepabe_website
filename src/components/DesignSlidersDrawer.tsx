import { useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import { DesignTokens } from '../types/store';

interface DesignSlidersDrawerProps {
  open: boolean;
  onClose: () => void;
  tokens: DesignTokens;
  onChange: (next: DesignTokens) => void;
  onReset: () => void;
}

type SliderTab = 'colors' | 'layout' | 'typography' | 'stars';

export function DesignSlidersDrawer({
  open,
  onClose,
  tokens,
  onChange,
  onReset,
}: DesignSlidersDrawerProps) {
  const [activeTab, setActiveTab] = useState<SliderTab>('colors');
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof DesignTokens>(key: K, value: DesignTokens[K]) => {
    onChange({ ...tokens, [key]: value });
  };

  const handleCopyTokens = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(tokens, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  if (!open) return null;

  return (
    <aside
      aria-label="Design Studio Sliders"
      className="fixed bottom-5 right-5 z-50 w-[min(360px,calc(100vw-2.5rem))] max-h-[76vh] flex flex-col overflow-hidden border bg-white shadow-2xl"
      style={{
        borderColor: 'var(--pb-border)',
        borderRadius: 'var(--pb-radius)',
      }}
    >
      <div
        className="flex items-center justify-between gap-3 border-b px-4 py-3"
        style={{ borderColor: 'var(--pb-border)' }}
      >
            <div>
              <h2 className="font-display text-sm font-semibold text-[var(--pb-accent)]">
                Design Studio
              </h2>
              <p className="text-[11px] text-[var(--pb-text-muted)]">
                Gallery white, monochrome ink, spacing &amp; type
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Design Sliders"
              className="inline-flex h-8 w-8 items-center justify-center border text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div
            className="grid grid-cols-4 gap-1 border-b p-1.5 text-[11px]"
            style={{
              backgroundColor: 'var(--pb-surface)',
              borderColor: 'var(--pb-border)',
            }}
          >
            {(
              [
                { id: 'colors', label: 'Colors' },
                { id: 'layout', label: 'Layout' },
                { id: 'typography', label: 'Type' },
                { id: 'stars', label: 'Stars' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[var(--pb-accent)] text-white'
                    : 'text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {activeTab === 'colors' && (
              <>
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Gallery White Warmth</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.whiteWarmth}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    step={1}
                    value={tokens.whiteWarmth}
                    onChange={(e) => update('whiteWarmth', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Midnight Blue Hue</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.blueHue}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={210}
                    max={236}
                    value={tokens.blueHue}
                    onChange={(e) => update('blueHue', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Blue Accent Lightness</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.blueLightness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={28}
                    value={tokens.blueLightness}
                    onChange={(e) => update('blueLightness', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>
              </>
            )}

            {activeTab === 'layout' && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Product Grid Columns</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.gridColumns} cols
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([2, 3, 4] as const).map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => update('gridColumns', cols)}
                        className={`border py-1.5 font-mono-tabular cursor-pointer ${
                          tokens.gridColumns === cols
                            ? 'border-[var(--pb-accent)] bg-[var(--pb-accent)] text-white'
                            : 'border-[var(--pb-border)] text-[var(--pb-text-secondary)]'
                        }`}
                      >
                        {cols} Cols
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Pedestal Corner Radius</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.cardRadius}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={2}
                    value={tokens.cardRadius}
                    onChange={(e) => update('cardRadius', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Section Whitespace</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.sectionPadding}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={48}
                    max={120}
                    step={4}
                    value={tokens.sectionPadding}
                    onChange={(e) => update('sectionPadding', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>
              </>
            )}

            {activeTab === 'typography' && (
              <>
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Hero Display Scale</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.displayScale.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.2}
                    step={0.05}
                    value={tokens.displayScale}
                    onChange={(e) => update('displayScale', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Body Font Size</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.bodySize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={18}
                    step={1}
                    value={tokens.bodySize}
                    onChange={(e) => update('bodySize', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>

                <div
                  className="border p-3 space-y-1 text-[11px] text-[var(--pb-text-secondary)]"
                  style={{ borderColor: 'var(--pb-border)' }}
                >
                  <div>Display &amp; Body Sans: Archivo</div>
                  <div>Tabular Numerals: Archivo</div>
                </div>
              </>
            )}

            {activeTab === 'stars' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--pb-text-secondary)]">Orbiting Dizzy Stars</span>
                  <button
                    type="button"
                    onClick={() => update('showDizzyStars', !tokens.showDizzyStars)}
                    className="border px-3 py-1 font-medium cursor-pointer"
                    style={{
                      borderColor: 'var(--pb-accent)',
                      backgroundColor: tokens.showDizzyStars ? 'var(--pb-accent)' : '#FFFFFF',
                      color: tokens.showDizzyStars ? '#FFFFFF' : 'var(--pb-accent)',
                    }}
                  >
                    {tokens.showDizzyStars ? 'Enabled' : 'Hidden'}
                  </button>
                </div>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-[var(--pb-text-secondary)]">
                    <span>Orbit Speed</span>
                    <span className="font-mono-tabular text-[var(--pb-accent)]">
                      {tokens.starOrbitSpeed.toFixed(1)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.4}
                    step={0.1}
                    value={tokens.starOrbitSpeed}
                    onChange={(e) => update('starOrbitSpeed', Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                </label>
              </>
            )}
          </div>

          <div
            className="flex items-center justify-between gap-2 border-t px-4 py-3"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleCopyTokens}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--pb-accent)',
                color: 'var(--pb-accent-ink)',
              }}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Tokens
                </>
              )}
            </button>
          </div>
    </aside>
  );
}
