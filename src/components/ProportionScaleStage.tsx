import { useMemo, useRef, useState } from 'react';
import { Check, Minus, RotateCcw } from 'lucide-react';
import { CAMPAIGN_MEDIA } from '../data/catalog';
import { ProductItem, ProductVariant } from '../types/store';
import { useTransparentCutout } from '../utils/cutoutFilter';
import {
  clampMannequinBagPosition,
  computeEssentialPlatePct,
  computeProportionScaleMetrics,
  DAILY_ESSENTIAL_SPECS,
  EssentialItemId,
  getMannequinCarryPresetPosition,
  MannequinBagPosition,
  MannequinCarryPreset,
  ReferenceStatureCm,
} from '../utils/proportionGuide';

interface ProportionScaleStageProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
}

const STATURE_OPTIONS: { cm: ReferenceStatureCm; label: string }[] = [
  { cm: 160, label: '160 cm' },
  { cm: 170, label: '170 cm' },
  { cm: 182, label: '182 cm' },
];

const CARRY_PRESETS: { id: MannequinCarryPreset; label: string }[] = [
  { id: 'crossbody', label: 'Crossbody' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'hand', label: 'Hand' },
];

const ELEVATION_TICKS_CM = [200, 150, 100, 50, 0] as const;
const INITIAL_SIDE_POS: MannequinBagPosition = { xPct: 67, bottomCm: 61 };

export function ProportionScaleStage({
  product,
  selectedVariant,
}: ProportionScaleStageProps) {
  const [statureCm, setStatureCm] = useState<ReferenceStatureCm>(170);
  const [bagPos, setBagPos] = useState<MannequinBagPosition>(INITIAL_SIDE_POS);
  const [activePreset, setActivePreset] = useState<MannequinCarryPreset | null>(null);
  const [activeEssential, setActiveEssential] = useState<EssentialItemId | null>(null);
  const [isDraggingBag, setIsDraggingBag] = useState<boolean>(false);

  const wallRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseXPct: number;
    baseBottomCm: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    baseXPct: INITIAL_SIDE_POS.xPct,
    baseBottomCm: INITIAL_SIDE_POS.bottomCm,
  });

  const variantStudioFrame =
    product.images[selectedVariant.preferredFrameIndex] ?? product.images[0];
  const rawBagSrc =
    (selectedVariant.preferredFrameIndex > 0 ? variantStudioFrame?.url : undefined) ||
    product.cutoutUrl ||
    variantStudioFrame?.url ||
    product.images[0]?.url;

  const bagCutoutSrc = useTransparentCutout(rawBagSrc, Boolean(rawBagSrc));

  const metrics = useMemo(
    () =>
      computeProportionScaleMetrics({
        handle: product.handle,
        widthCm: product.widthCm,
        heightCm: product.heightCm,
        dimensions: product.dimensions,
        statureCm,
      }),
    [product.handle, product.widthCm, product.heightCm, product.dimensions, statureCm]
  );

  const displayBagWidthCqh = Number(metrics.calibratedImageWidthPctOfPlate.toFixed(2));
  const displayBagMaxHeightCqh = Number(
    ((Math.max(metrics.heightCm * 3.1, metrics.widthCm * 2.5) / 200) * 100).toFixed(2)
  );
  const bottomCqh = Number(((bagPos.bottomCm / metrics.plateHeightCm) * 100).toFixed(2));

  const essentialPlatePct = activeEssential
    ? computeEssentialPlatePct(activeEssential, metrics.plateHeightCm)
    : null;
  const essentialSpec = activeEssential ? DAILY_ESSENTIAL_SPECS[activeEssential] : null;
  const essentialFits = activeEssential ? metrics.essentialsFit[activeEssential] : false;

  const handleApplyPreset = (preset: MannequinCarryPreset) => {
    setActivePreset(preset);
    setBagPos(getMannequinCarryPresetPosition(preset, statureCm, metrics.heightCm));
  };

  const handleResetPosition = () => {
    setActivePreset(null);
    setActiveEssential(null);
    setBagPos(INITIAL_SIDE_POS);
  };

  return (
    <div className="flex flex-col bg-white select-none">
      {/* Interactive 200 cm Elevation Wall */}
      <div className="relative w-full px-5 sm:px-8 pt-6 pb-4">
        <div
          ref={wallRef}
          data-testid="scale-elevation-wall"
          className="relative w-full h-[300px] sm:h-[360px] border-b border-black/15"
          style={{ containerType: 'size' }}
        >
          {ELEVATION_TICKS_CM.map((cm) => {
            const bottomPct = (cm / metrics.plateHeightCm) * 100;
            return (
              <div
                key={cm}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 border-t border-black/[0.06] flex items-start"
                style={{ bottom: `${bottomPct}%` }}
              >
                <span
                  className={`font-mono-tabular text-[11px] text-[var(--pb-text-muted)] pr-2 bg-white ${
                    cm === 200 ? 'translate-y-0.5' : '-translate-y-2.5'
                  }`}
                >
                  {cm}
                </span>
              </div>
            );
          })}

          {/* Calibrated 3D Mannequin */}
          <div
            className="pointer-events-none absolute bottom-0 z-10 flex flex-col items-center justify-end transition-all duration-200"
            style={{
              left: '40%',
              transform: 'translateX(-50%)',
              height: `${metrics.figureHeightPctOfPlate}cqh`,
            }}
          >
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono-tabular text-[11px] text-[var(--pb-text-muted)] whitespace-nowrap">
              {statureCm} cm
            </span>
            <img
              src={CAMPAIGN_MEDIA.mannequinUrl}
              alt={`${statureCm} cm sculptural reference mannequin`}
              draggable={false}
              className="h-full w-auto object-contain drop-shadow-[0_10px_14px_rgba(17,17,17,0.1)]"
            />
          </div>

          {/* 1:1 Daily Essential Reference Object Comparison */}
          {essentialPlatePct && essentialSpec && (
            <div
              data-testid="scale-essential-ref"
              className="pointer-events-none absolute z-15 flex flex-col items-center transition-all duration-200"
              style={{
                left: '84%',
                bottom: '30.5%',
                transform: 'translateX(-50%)',
              }}
            >
              <span
                className={`mb-1.5 font-mono-tabular text-[10px] whitespace-nowrap ${
                  essentialFits ? 'text-[var(--pb-accent)]' : 'text-[#B91C1C]'
                }`}
              >
                {essentialSpec.label} ({essentialSpec.dimensionsLabel})
              </span>
              <div
                className={`border flex items-center justify-center transition-colors ${
                  essentialFits
                    ? 'border-[var(--pb-accent)] bg-[#F7F6F3]'
                    : 'border-[#B91C1C]/65 border-dashed bg-white'
                }`}
                style={{
                  width: `${essentialPlatePct.widthPctOfPlate}cqh`,
                  height: `${essentialPlatePct.heightPctOfPlate}cqh`,
                }}
              >
                <span className="sr-only">{essentialSpec.label} 1:1 footprint</span>
              </div>
            </div>
          )}

          {/* Draggable 1:1 Bag Cutout */}
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Drag ${product.name} onto mannequin (${Math.round(bagPos.bottomCm)} cm height)`}
            aria-valuemin={12}
            aria-valuemax={138}
            aria-valuenow={Math.round(bagPos.bottomCm)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setActivePreset(null);
                setBagPos((prev) => clampMannequinBagPosition({ ...prev, xPct: prev.xPct - 3 }));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setActivePreset(null);
                setBagPos((prev) => clampMannequinBagPosition({ ...prev, xPct: prev.xPct + 3 }));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActivePreset(null);
                setBagPos((prev) => clampMannequinBagPosition({ ...prev, bottomCm: prev.bottomCm + 4 }));
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActivePreset(null);
                setBagPos((prev) => clampMannequinBagPosition({ ...prev, bottomCm: prev.bottomCm - 4 }));
              }
            }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.stopPropagation();
              dragStateRef.current = {
                active: true,
                startX: e.clientX,
                startY: e.clientY,
                baseXPct: bagPos.xPct,
                baseBottomCm: bagPos.bottomCm,
              };
              setIsDraggingBag(true);
              setActivePreset(null);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragStateRef.current.active || !wallRef.current) return;
              const rect = wallRef.current.getBoundingClientRect();
              const dxPct = ((e.clientX - dragStateRef.current.startX) / Math.max(1, rect.width)) * 100;
              const dyCm =
                -((e.clientY - dragStateRef.current.startY) / Math.max(1, rect.height)) *
                metrics.plateHeightCm;
              setBagPos(
                clampMannequinBagPosition({
                  xPct: dragStateRef.current.baseXPct + dxPct,
                  bottomCm: dragStateRef.current.baseBottomCm + dyCm,
                })
              );
            }}
            onPointerUp={(e) => {
              if (!dragStateRef.current.active) return;
              dragStateRef.current.active = false;
              setIsDraggingBag(false);
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {
                // Ignore release error
              }
            }}
            onPointerCancel={() => {
              dragStateRef.current.active = false;
              setIsDraggingBag(false);
            }}
            className={`group absolute z-20 flex flex-col items-center touch-none focus:outline-none ${
              isDraggingBag ? 'cursor-grabbing' : 'cursor-grab transition-all duration-200'
            }`}
            style={{
              left: `${bagPos.xPct}%`,
              bottom: `${bottomCqh}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <span className="mb-1.5 font-mono-tabular text-[11px] text-[var(--pb-accent)] whitespace-nowrap pointer-events-none">
              {product.dimensions}
            </span>

            <div
              data-testid="scale-bag-frame"
              data-width-cqh={displayBagWidthCqh}
              className="relative flex items-center justify-center"
              style={{
                width: `${displayBagWidthCqh}cqh`,
                maxHeight: `${displayBagMaxHeightCqh}cqh`,
              }}
            >
              <img
                src={bagCutoutSrc}
                alt={`${product.name} in true 1:1 proportion`}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-full object-contain drop-shadow-[0_10px_16px_rgba(17,17,17,0.14)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Compact Control Strip */}
      <div
        className="border-t bg-white px-5 sm:px-8 py-4 space-y-3 text-[length:var(--pb-fs-ui)]"
        style={{ borderColor: 'var(--pb-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Stature selector */}
          <div className="flex items-center gap-3">
            <span className="text-[var(--pb-text-muted)]">Height</span>
            <div className="flex items-center gap-3">
              {STATURE_OPTIONS.map((opt) => (
                <button
                  key={opt.cm}
                  type="button"
                  onClick={() => setStatureCm(opt.cm)}
                  className={`font-mono-tabular pb-0.5 cursor-pointer transition-colors ${
                    statureCm === opt.cm
                      ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                      : 'text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Carry presets */}
          <div className="flex flex-wrap items-center gap-3.5">
            {CARRY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className={`pb-0.5 cursor-pointer transition-colors ${
                  activePreset === preset.id
                    ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                    : 'text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleResetPosition}
              className="inline-flex items-center gap-1 text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div
          className="border-t pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--pb-text-secondary)]"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <div className="flex flex-wrap items-center gap-3.5">
            {(
              [
                { id: 'phone' as EssentialItemId, label: 'Phone', ok: metrics.essentialsFit.phone },
                {
                  id: 'tablet11' as EssentialItemId,
                  label: '11" Tablet',
                  ok: metrics.essentialsFit.tablet11,
                },
                {
                  id: 'laptop14' as EssentialItemId,
                  label: '14" Laptop',
                  ok: metrics.essentialsFit.laptop14,
                },
              ] as const
            ).map((item) => {
              const selected = activeEssential === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setActiveEssential((prev) => (prev === item.id ? null : item.id))
                  }
                  className={`inline-flex items-center gap-1 pb-0.5 cursor-pointer transition-colors ${
                    selected
                      ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                      : item.ok
                      ? 'text-[var(--pb-accent)] hover:opacity-75'
                      : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                  }`}
                >
                  {item.ok ? (
                    <Check className="w-3.5 h-3.5 text-[var(--pb-accent)]" aria-hidden="true" />
                  ) : (
                    <Minus className="w-3.5 h-3.5 opacity-45" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono-tabular text-[var(--pb-text-muted)]">
            Click item to compare 1:1 · {Math.round(metrics.widthVsTorsoRatio * 100)}% shoulder span
          </span>
        </div>
      </div>
    </div>
  );
}
