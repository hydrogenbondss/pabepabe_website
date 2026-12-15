import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Minus, RotateCcw } from 'lucide-react';
import { CAMPAIGN_MEDIA } from '../data/catalog';
import { ProductItem, ProductVariant } from '../types/store';
import { FULL_BLEED_STUDIO_URLS } from '../utils/catalogHelpers';
import { useTransparentCutout } from '../utils/cutoutFilter';
import { getBagMirrorAnatomy } from '../utils/mirrorTracking';
import {
  buildHouseSilhouetteShelf,
  CarrySchematicPose,
  clampMannequinBagPosition,
  cmToInchesLabel,
  computeBagVolumetricCapacity,
  computeCarrySchematicPose,
  computeEssentialPlatePct,
  computeProportionScaleMetrics,
  DAILY_ESSENTIAL_SPECS,
  easeOutCubic,
  EssentialItemId,
  formatCubicBezierPath,
  getBagStrapDropSpecs,
  getMannequinCarryPresetPosition,
  getPlainSizeCategory,
  HouseSilhouetteSpec,
  interpolateCarrySchematic,
  MannequinBagPosition,
  MannequinCarryPreset,
  ReferenceStatureCm,
  STRAP_SCHEMATIC_VIEWBOX,
} from '../utils/proportionGuide';

interface ProportionScaleStageProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
}

type GuideTab = 'proportion' | 'strap-drop' | 'volume';

const GUIDE_TABS: { id: GuideTab; label: string }[] = [
  { id: 'proportion', label: 'On Body' },
  { id: 'strap-drop', label: 'Strap Drop' },
  { id: 'volume', label: 'What Fits' },
];

const STATURE_OPTIONS: { cm: ReferenceStatureCm; label: string }[] = [
  { cm: 160, label: '160 cm' },
  { cm: 170, label: '170 cm' },
  { cm: 182, label: '182 cm' },
];

const CARRY_PRESET_LABELS: Record<MannequinCarryPreset, string> = {
  crossbody: 'Crossbody',
  shoulder: 'Shoulder',
  hand: 'Hand',
};

const ELEVATION_TICKS_CM = [200, 150, 100, 50, 0] as const;
const INITIAL_SIDE_POS: MannequinBagPosition = { xPct: 68, xOffsetCqh: 26, bottomCm: 61 };
const CARRY_TRANSITION_MS = 360;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function CarryModeSelector({
  options,
  activeId,
  onSelect,
  testIdPrefix,
}: {
  options: { id: MannequinCarryPreset; label: string }[];
  activeId: MannequinCarryPreset | null;
  onSelect: (id: MannequinCarryPreset) => void;
  testIdPrefix: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ x: number; w: number; visible: boolean }>({
    x: 0,
    w: 0,
    visible: false,
  });

  useEffect(() => {
    const updateIndicator = () => {
      if (!activeId || !containerRef.current) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const btn = btnRefs.current[activeId];
      if (!btn) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      setIndicator({
        x: btn.offsetLeft,
        w: btn.offsetWidth,
        visible: true,
      });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeId, options]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Carry mode"
      className="relative inline-flex items-center gap-4 text-xs"
    >
      {options.map((preset) => {
        const isActive = activeId === preset.id;
        return (
          <button
            key={preset.id}
            ref={(el) => {
              btnRefs.current[preset.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-testid={`${testIdPrefix}-${preset.id}`}
            onClick={() => onSelect(preset.id)}
            className={`pb-1 cursor-pointer transition-colors duration-200 ${
              isActive
                ? 'text-[var(--pb-accent)] font-medium'
                : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-[var(--pb-accent)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          width: `${indicator.w}px`,
          transform: `translate3d(${indicator.x}px, 0, 0)`,
          opacity: indicator.visible ? 1 : 0,
        }}
      />
    </div>
  );
}

function HouseShelfSilhouette({
  entry,
  bodyScaleCqwPerCm,
}: {
  entry: HouseSilhouetteSpec;
  bodyScaleCqwPerCm: number;
}) {
  const cutoutSrc = useTransparentCutout(entry.imageUrl, true, true);
  // Scale outer PNG width by bodySpanFrac so the sculpted leather body matches 1:1 relative cm across bags
  const bodyWidthCqw = entry.widthCm * bodyScaleCqwPerCm;
  const imgWidthCqw = Math.min(24, bodyWidthCqw / Math.max(0.45, entry.bodySpanFrac));
  const maxImgHeightCqw = Math.max(10, entry.heightCm * bodyScaleCqwPerCm * 2.25);

  return (
    <div className="flex flex-col items-center justify-end text-center min-w-0">
      <div
        className="flex items-end justify-center pb-2"
        style={{
          width: `${imgWidthCqw.toFixed(2)}cqw`,
          height: '18cqw',
          maxHeight: '116px',
          minHeight: '58px',
        }}
      >
        <img
          src={cutoutSrc ?? entry.imageUrl}
          alt={`${entry.label} (${entry.widthCm} × ${entry.heightCm} cm)`}
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-auto object-contain object-bottom transition-opacity ${
            entry.isCurrent
              ? 'opacity-100 drop-shadow-[0_6px_12px_rgba(17,17,17,0.16)]'
              : 'opacity-70'
          }`}
          style={{ maxHeight: `${Math.min(18, maxImgHeightCqw).toFixed(2)}cqw` }}
        />
      </div>

      <div
        className={`w-full border-t pt-2.5 px-0.5 space-y-0.5 ${
          entry.isCurrent ? 'border-[#111111]' : 'border-black/15'
        }`}
      >
        <p
          className={`text-[10px] sm:text-[11px] leading-tight truncate ${
            entry.isCurrent ? 'font-medium text-[var(--pb-accent)]' : 'text-[var(--pb-text-secondary)]'
          }`}
        >
          {entry.label}
        </p>
        <p className="font-mono-tabular text-[9px] sm:text-[10px] text-[var(--pb-text-muted)] whitespace-nowrap">
          {entry.isCurrent ? 'This piece' : `${entry.widthCm} × ${entry.heightCm} cm`}
        </p>
      </div>
    </div>
  );
}

export function ProportionScaleStage({
  product,
  selectedVariant,
}: ProportionScaleStageProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('proportion');
  const [statureCm, setStatureCm] = useState<ReferenceStatureCm>(170);
  const [bagPos, setBagPos] = useState<MannequinBagPosition>(INITIAL_SIDE_POS);
  const [activePreset, setActivePreset] = useState<MannequinCarryPreset | null>(null);
  const [activeEssential, setActiveEssential] = useState<EssentialItemId | null>(null);
  const [isDraggingBag, setIsDraggingBag] = useState<boolean>(false);
  const [wallSize, setWallSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const wallRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wallRef.current;
    if (!el || activeTab !== 'proportion') return;
    const syncSize = () => {
      setWallSize({ w: el.clientWidth, h: el.clientHeight });
    };
    syncSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab]);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseXPct: number;
    baseXOffsetCqh: number;
    baseBottomCm: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    baseXPct: INITIAL_SIDE_POS.xPct,
    baseXOffsetCqh: INITIAL_SIDE_POS.xOffsetCqh ?? 26,
    baseBottomCm: INITIAL_SIDE_POS.bottomCm,
  });

  const variantStudioFrame =
    product.images[selectedVariant.preferredFrameIndex] ?? product.images[0];
  const variantStudioUrl =
    selectedVariant.preferredFrameIndex > 0 &&
    variantStudioFrame?.url &&
    !FULL_BLEED_STUDIO_URLS.has(variantStudioFrame.url)
      ? variantStudioFrame.url
      : undefined;
  const rawBagSrc =
    variantStudioUrl ||
    product.cutoutUrl ||
    variantStudioFrame?.url ||
    product.images[0]?.url;

  const bagCutoutSrc = useTransparentCutout(rawBagSrc, Boolean(rawBagSrc), true);
  const bagAnatomy = useMemo(() => getBagMirrorAnatomy(product.handle), [product.handle]);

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

  const strapDrops = useMemo(
    () =>
      getBagStrapDropSpecs({
        handle: product.handle,
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        dimensions: product.dimensions,
      }),
    [product.handle, metrics.widthCm, metrics.heightCm, product.dimensions]
  );

  const allowedCarryOptions = useMemo(
    () =>
      strapDrops.allowedCarries.map((id) => ({
        id,
        label: CARRY_PRESET_LABELS[id],
      })),
    [strapDrops.allowedCarries]
  );

  const [diagramCarry, setDiagramCarry] = useState<MannequinCarryPreset>(
    strapDrops.allowedCarries[0] ?? 'shoulder'
  );

  useEffect(() => {
    setActivePreset(null);
    setBagPos(INITIAL_SIDE_POS);
    setDiagramCarry(strapDrops.allowedCarries[0] ?? 'shoulder');
  }, [product.handle, strapDrops.allowedCarries]);

  const volumetric = useMemo(
    () =>
      computeBagVolumetricCapacity({
        handle: product.handle,
        name: product.name,
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        dimensions: product.dimensions,
      }),
    [product.handle, product.name, metrics.widthCm, metrics.heightCm, product.dimensions]
  );

  const silhouetteShelf = useMemo(
    () =>
      buildHouseSilhouetteShelf({
        handle: product.handle,
        name: product.name,
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        currentImageUrl: rawBagSrc,
      }),
    [product.handle, product.name, metrics.widthCm, metrics.heightCm, rawBagSrc]
  );

  const plainSizeCategory = getPlainSizeCategory(metrics.widthCm, metrics.heightCm);

  // Smooth rAF-driven position interpolation for On Body carry mode presets & SVG overlay lockstep
  const [renderedBagPos, setRenderedBagPos] = useState<MannequinBagPosition>(bagPos);
  const renderedBagPosRef = useRef<MannequinBagPosition>(bagPos);

  useEffect(() => {
    renderedBagPosRef.current = renderedBagPos;
  }, [renderedBagPos]);

  useEffect(() => {
    if (isDraggingBag || prefersReducedMotion()) {
      renderedBagPosRef.current = bagPos;
      setRenderedBagPos(bagPos);
      return;
    }

    const from = renderedBagPosRef.current;
    const dx = Math.abs((from.xOffsetCqh ?? 26) - (bagPos.xOffsetCqh ?? 26));
    const dy = Math.abs(from.bottomCm - bagPos.bottomCm);
    if (dx < 0.05 && dy < 0.05) {
      renderedBagPosRef.current = bagPos;
      setRenderedBagPos(bagPos);
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / CARRY_TRANSITION_MS);
      const t = easeOutCubic(progress);
      const next: MannequinBagPosition = {
        xPct: from.xPct + (bagPos.xPct - from.xPct) * t,
        xOffsetCqh:
          (from.xOffsetCqh ?? (from.xPct - 42) * 1.9) +
          ((bagPos.xOffsetCqh ?? (bagPos.xPct - 42) * 1.9) -
            (from.xOffsetCqh ?? (from.xPct - 42) * 1.9)) *
            t,
        bottomCm: from.bottomCm + (bagPos.bottomCm - from.bottomCm) * t,
      };
      renderedBagPosRef.current = next;
      setRenderedBagPos(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [bagPos, isDraggingBag]);

  const displayBagWidthCqh = Number(metrics.calibratedImageWidthPctOfPlate.toFixed(2));
  const displayBagMaxHeightCqh = Number(
    ((Math.max(metrics.heightCm * 3.1, metrics.widthCm * 2.5) / 200) * 100).toFixed(2)
  );
  const bottomCqh = Number(((renderedBagPos.bottomCm / metrics.plateHeightCm) * 100).toFixed(2));

  const essentialPlatePct = activeEssential
    ? computeEssentialPlatePct(activeEssential, metrics.plateHeightCm)
    : null;
  const essentialSpec = activeEssential ? DAILY_ESSENTIAL_SPECS[activeEssential] : null;
  const essentialFits = activeEssential ? metrics.essentialsFit[activeEssential] : false;

  const handleApplyPreset = (preset: MannequinCarryPreset) => {
    setActivePreset(preset);
    setDiagramCarry(preset);
    setBagPos(
      getMannequinCarryPresetPosition(preset, statureCm, metrics.heightCm, metrics.widthCm)
    );
  };

  const handleChangeStature = (nextStature: ReferenceStatureCm) => {
    setStatureCm(nextStature);
    if (activePreset) {
      setBagPos(
        getMannequinCarryPresetPosition(
          activePreset,
          nextStature,
          metrics.heightCm,
          metrics.widthCm
        )
      );
    }
  };

  const handleResetPosition = () => {
    setActivePreset(null);
    setActiveEssential(null);
    setBagPos(INITIAL_SIDE_POS);
  };

  const activeDropReadout =
    activePreset === 'shoulder' && strapDrops.shoulderDropCm !== null
      ? `Shoulder drop ${strapDrops.shoulderDropCm} cm`
      : activePreset === 'hand'
      ? strapDrops.handleDropCm
        ? `Handle drop ${strapDrops.handleDropCm} cm`
        : 'Held in hand'
      : activePreset === 'crossbody' &&
        strapDrops.crossbodyDropMinCm !== null &&
        strapDrops.crossbodyDropMaxCm !== null
      ? `Crossbody drop ${strapDrops.crossbodyDropMinCm}–${strapDrops.crossbodyDropMaxCm} cm`
      : allowedCarryOptions.length === 1 && allowedCarryOptions[0]?.id === 'hand'
      ? `Hand carry only · ${metrics.widthCm} × ${metrics.heightCm} × ${metrics.depthCm} cm`
      : !allowedCarryOptions.some((o) => o.id === 'crossbody')
      ? `Shoulder & hand · ${metrics.widthCm} × ${metrics.heightCm} × ${metrics.depthCm} cm`
      : `${metrics.widthCm} × ${metrics.heightCm} × ${metrics.depthCm} cm`;

  // Animated Parametric Strap Drop Schematic Pose (crossbody / shoulder / hand)
  const effectiveDiagramCarry: MannequinCarryPreset = allowedCarryOptions.some(
    (c) => c.id === diagramCarry
  )
    ? diagramCarry
    : allowedCarryOptions[0]?.id ?? 'hand';

  const targetSchematicPose = useMemo(
    () =>
      computeCarrySchematicPose({
        carry: effectiveDiagramCarry,
        statureCm,
        widthCm: metrics.widthCm,
        heightCm: metrics.heightCm,
        strapDrops,
      }),
    [effectiveDiagramCarry, statureCm, metrics.widthCm, metrics.heightCm, strapDrops]
  );

  const [renderedSchematicPose, setRenderedSchematicPose] =
    useState<CarrySchematicPose>(targetSchematicPose);
  const schematicPoseRef = useRef<CarrySchematicPose>(targetSchematicPose);
  const schematicHandleRef = useRef<string>(product.handle);

  useEffect(() => {
    // Snap immediately when switching bag silhouette or under reduced motion
    if (schematicHandleRef.current !== product.handle || prefersReducedMotion()) {
      schematicHandleRef.current = product.handle;
      schematicPoseRef.current = targetSchematicPose;
      setRenderedSchematicPose(targetSchematicPose);
      return;
    }

    const fromPose = schematicPoseRef.current;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / CARRY_TRANSITION_MS);
      const nextPose = interpolateCarrySchematic(fromPose, targetSchematicPose, progress);
      schematicPoseRef.current = nextPose;
      setRenderedSchematicPose(nextPose);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetSchematicPose, product.handle]);

  // Proportional shelf scaling across all displayed archive pieces so total width stays balanced
  const totalShelfWidthCm = silhouetteShelf.reduce((sum, item) => sum + item.widthCm, 0);
  const bodyScaleCqwPerCm = Math.min(0.32, 46 / Math.max(100, totalShelfWidthCm));

  const bagLeftCss =
    typeof renderedBagPos.xOffsetCqh === 'number'
      ? `calc(42% + ${renderedBagPos.xOffsetCqh}cqh)`
      : `${renderedBagPos.xPct}%`;

  // Interpolated On Body carry origin & arc state synced smoothly with renderedBagPos
  const targetOriginState = useMemo(() => {
    const preset = activePreset ?? 'shoulder';
    const datumCm = preset === 'hand' ? statureCm * 0.46 : statureCm * 0.815;
    const originXNorm =
      preset === 'crossbody' ? 0.052 : preset === 'shoulder' ? -0.115 : -0.145;
    const curveFactor = preset === 'crossbody' ? 1 : 0;
    return { datumCm, originXNorm, curveFactor };
  }, [activePreset, statureCm]);

  const [renderedOriginState, setRenderedOriginState] = useState(targetOriginState);
  const originStateRef = useRef(targetOriginState);

  useEffect(() => {
    if (prefersReducedMotion()) {
      originStateRef.current = targetOriginState;
      setRenderedOriginState(targetOriginState);
      return;
    }
    const from = originStateRef.current;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / CARRY_TRANSITION_MS);
      const t = easeOutCubic(progress);
      const next = {
        datumCm: from.datumCm + (targetOriginState.datumCm - from.datumCm) * t,
        originXNorm: from.originXNorm + (targetOriginState.originXNorm - from.originXNorm) * t,
        curveFactor: from.curveFactor + (targetOriginState.curveFactor - from.curveFactor) * t,
      };
      originStateRef.current = next;
      setRenderedOriginState(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetOriginState]);

  // Exact pixel geometry for architectural On Body carry datum lines & animated crossbody/shoulder guide
  const carryOverlaySvg = useMemo(() => {
    if (!activePreset || wallSize.w <= 0 || wallSize.h <= 0) return null;
    const { w, h } = wallSize;
    const cmToY = (cm: number) => h - (cm / metrics.plateHeightCm) * h;
    const xCqh = renderedBagPos.xOffsetCqh ?? (renderedBagPos.xPct - 42) * 1.9;
    const bagCenterX = 0.42 * w + (xCqh / 100) * h;
    const bagTopCm = Math.min(
      metrics.plateHeightCm - 8,
      renderedBagPos.bottomCm + metrics.heightCm * 1.05
    );
    const bagBaseY = cmToY(renderedBagPos.bottomCm);
    const bagTopY = cmToY(bagTopCm);

    const datumY = cmToY(renderedOriginState.datumCm);
    const originX = 0.42 * w + renderedOriginState.originXNorm * h;

    const midX = (originX + bagCenterX) * 0.5;
    const midY = (datumY + bagTopY) * 0.5;
    const ctrlX = midX - 0.025 * h * renderedOriginState.curveFactor;
    const ctrlY = midY * (1 + 0.12 * renderedOriginState.curveFactor);

    return {
      w,
      h,
      datumY,
      originX,
      bagCenterX,
      bagTopY,
      bagBaseY,
      ctrlX,
      ctrlY,
      curveFactor: renderedOriginState.curveFactor,
      baseCmLabel: `${Math.round(renderedBagPos.bottomCm)} cm`,
    };
  }, [
    activePreset,
    wallSize,
    renderedBagPos,
    renderedOriginState,
    metrics.plateHeightCm,
    metrics.heightCm,
  ]);

  return (
    <div className="flex flex-col bg-white select-none">
      {/* Compact Architectural Tab & Summary Strip */}
      <div
        className="border-b bg-[#F7F6F3] px-5 sm:px-8 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'var(--pb-border)' }}
      >
        <nav
          role="tablist"
          aria-label="Dimensional size guide views"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {GUIDE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-3 text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--pb-accent)] font-medium'
                    : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--pb-accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-3 py-2 text-[11px] font-mono-tabular text-[var(--pb-text-muted)]">
          <span>
            {metrics.widthCm} × {metrics.heightCm} × {metrics.depthCm} cm
          </span>
        </div>
      </div>

      {/* TAB 1: Interactive 200 cm Mannequin Proportion Elevation Wall */}
      {activeTab === 'proportion' && (
        <>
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
                  left: '42%',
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

              {/* Architectural Carry Datum & Strap Routing Guide Overlay */}
              {carryOverlaySvg && activePreset && (
                <svg
                  data-testid="onbody-carry-overlay"
                  width={carryOverlaySvg.w}
                  height={carryOverlaySvg.h}
                  viewBox={`0 0 ${carryOverlaySvg.w} ${carryOverlaySvg.h}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-15"
                >
                  {/* Carry Anchor Datum Line */}
                  <line
                    x1={Math.min(carryOverlaySvg.originX, carryOverlaySvg.bagCenterX) - 18}
                    y1={carryOverlaySvg.datumY}
                    x2={Math.max(carryOverlaySvg.originX, carryOverlaySvg.bagCenterX) + 18}
                    y2={carryOverlaySvg.datumY}
                    stroke="rgba(17, 17, 17, 0.28)"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                  />

                  {/* Smoothly Morphing Carry Routing Arc */}
                  <path
                    d={`M ${carryOverlaySvg.originX.toFixed(1)} ${carryOverlaySvg.datumY.toFixed(1)} Q ${carryOverlaySvg.ctrlX.toFixed(1)} ${carryOverlaySvg.ctrlY.toFixed(1)} ${carryOverlaySvg.bagCenterX.toFixed(1)} ${carryOverlaySvg.bagTopY.toFixed(1)}`}
                    fill="none"
                    stroke={`rgba(17, 17, 17, ${(0.42 + carryOverlaySvg.curveFactor * 0.24).toFixed(2)})`}
                    strokeWidth={(1.05 + carryOverlaySvg.curveFactor * 0.35).toFixed(2)}
                    strokeDasharray={carryOverlaySvg.curveFactor > 0.35 ? '4 3' : '2 3'}
                  />

                  {/* Anchor Origin Ring */}
                  <circle
                    cx={carryOverlaySvg.originX}
                    cy={carryOverlaySvg.datumY}
                    r="3.2"
                    fill="#FFFFFF"
                    stroke="#111111"
                    strokeWidth="1.2"
                  />

                  {/* Subtle Base Elevation Tick */}
                  <line
                    x1={Math.max(36, carryOverlaySvg.bagCenterX - 42)}
                    y1={carryOverlaySvg.bagBaseY}
                    x2={Math.min(carryOverlaySvg.w - 16, carryOverlaySvg.bagCenterX + 42)}
                    y2={carryOverlaySvg.bagBaseY}
                    stroke="rgba(17, 17, 17, 0.25)"
                    strokeWidth="1"
                  />
                  <text
                    x={Math.max(38, carryOverlaySvg.bagCenterX - 54)}
                    y={carryOverlaySvg.bagBaseY + 3}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#737373"
                  >
                    {carryOverlaySvg.baseCmLabel}
                  </text>
                </svg>
              )}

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
                aria-valuemin={10}
                aria-valuemax={138}
                aria-valuenow={Math.round(bagPos.bottomCm)}
                onKeyDown={(e) => {
                  const baseOffset = bagPos.xOffsetCqh ?? (bagPos.xPct - 42) * 1.9;
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setActivePreset(null);
                    setBagPos((prev) =>
                      clampMannequinBagPosition({
                        ...prev,
                        xPct: prev.xPct - 3,
                        xOffsetCqh: baseOffset - 3,
                      })
                    );
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActivePreset(null);
                    setBagPos((prev) =>
                      clampMannequinBagPosition({
                        ...prev,
                        xPct: prev.xPct + 3,
                        xOffsetCqh: baseOffset + 3,
                      })
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActivePreset(null);
                    setBagPos((prev) =>
                      clampMannequinBagPosition({ ...prev, bottomCm: prev.bottomCm + 4 })
                    );
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActivePreset(null);
                    setBagPos((prev) =>
                      clampMannequinBagPosition({ ...prev, bottomCm: prev.bottomCm - 4 })
                    );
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
                    baseXOffsetCqh: bagPos.xOffsetCqh ?? (bagPos.xPct - 42) * 1.9,
                    baseBottomCm: bagPos.bottomCm,
                  };
                  setIsDraggingBag(true);
                  setActivePreset(null);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!dragStateRef.current.active || !wallRef.current) return;
                  const rect = wallRef.current.getBoundingClientRect();
                  const dxPx = e.clientX - dragStateRef.current.startX;
                  const dxPct = (dxPx / Math.max(1, rect.width)) * 100;
                  const dxCqh = (dxPx / Math.max(1, rect.height)) * 100;
                  const dyCm =
                    -((e.clientY - dragStateRef.current.startY) / Math.max(1, rect.height)) *
                    metrics.plateHeightCm;
                  setBagPos(
                    clampMannequinBagPosition({
                      xPct: dragStateRef.current.baseXPct + dxPct,
                      xOffsetCqh: dragStateRef.current.baseXOffsetCqh + dxCqh,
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
                  isDraggingBag ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{
                  left: bagLeftCss,
                  bottom: `${bottomCqh}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                {!activePreset && (
                  <span className="mb-1.5 font-mono-tabular text-[11px] text-[var(--pb-accent)] whitespace-nowrap pointer-events-none bg-white/85 px-1">
                    {product.dimensions}
                  </span>
                )}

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

          <div
            className="border-t bg-white px-5 sm:px-8 py-4 space-y-3 text-[length:var(--pb-fs-ui)]"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-[var(--pb-text-muted)]">Height</span>
                <div className="flex items-center gap-3">
                  {STATURE_OPTIONS.map((opt) => (
                    <button
                      key={opt.cm}
                      type="button"
                      onClick={() => handleChangeStature(opt.cm)}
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

              <div className="flex flex-wrap items-center gap-4">
                <CarryModeSelector
                  options={allowedCarryOptions}
                  activeId={activePreset}
                  onSelect={handleApplyPreset}
                  testIdPrefix="onbody-carry"
                />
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
                {activeDropReadout}
              </span>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: Architectural Strap Drop Blueprint & Animated Carry Schematic */}
      {activeTab === 'strap-drop' && (
        <div data-testid="strap-drop-diagram" className="p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Sculptural 3D Mannequin & Real Cutout Strap Drop Elevation */}
            <div
              data-testid="strap-drop-stage"
              className="md:col-span-6 relative aspect-[8/7] w-full overflow-hidden border bg-[#F7F6F3]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              {/* Layer 1: Anatomical Horizontal Reference Datums */}
              <svg
                viewBox={`0 0 ${STRAP_SCHEMATIC_VIEWBOX.width} ${STRAP_SCHEMATIC_VIEWBOX.height}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full"
              >
                {[
                  { y: renderedSchematicPose.shoulderDatumY, label: 'COLLARBONE', solid: true },
                  { y: renderedSchematicPose.waistDatumY, label: 'WAIST', solid: false },
                  { y: renderedSchematicPose.hipDatumY, label: 'HIGH HIP', solid: false },
                  { y: renderedSchematicPose.thighDatumY, label: 'MID THIGH', solid: false },
                ].map((datum) => (
                  <g key={datum.label}>
                    <line
                      x1="12"
                      y1={datum.y}
                      x2="308"
                      y2={datum.y}
                      stroke="rgba(17,17,17,0.10)"
                      strokeWidth="0.9"
                      strokeDasharray={datum.solid ? 'none' : '2.5 3'}
                    />
                    <text
                      x="12"
                      y={datum.y - 4}
                      fontSize="7.5"
                      fill="#737373"
                      letterSpacing="1.1"
                    >
                      {datum.label}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Layer 2: Reused 3D Sculptural Reference Mannequin (Calibrated Crown-to-Thigh Crop) */}
              <img
                src={CAMPAIGN_MEDIA.mannequinUrl}
                alt={`${statureCm} cm sculptural reference mannequin`}
                draggable={false}
                className="pointer-events-none absolute z-10 max-w-none select-none opacity-95 drop-shadow-[0_10px_16px_rgba(17,17,17,0.08)]"
                style={{
                  left: `${(renderedSchematicPose.mannequinLeftPx / STRAP_SCHEMATIC_VIEWBOX.width) * 100}%`,
                  top: `${(renderedSchematicPose.mannequinTopPx / STRAP_SCHEMATIC_VIEWBOX.height) * 100}%`,
                  width: `${(renderedSchematicPose.mannequinWidthPx / STRAP_SCHEMATIC_VIEWBOX.width) * 100}%`,
                  height: `${(renderedSchematicPose.mannequinHeightPx / STRAP_SCHEMATIC_VIEWBOX.height) * 100}%`,
                }}
              />

              {/* Subtle Editorial Bottom Crop Mist */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-8 bg-gradient-to-t from-[#F7F6F3] via-[#F7F6F3]/65 to-transparent"
              />

              {/* Layer 3: Real Photographic Bag Cutout at Calibrated 1:1 Scale */}
              {(() => {
                const imgWidthSvg = renderedSchematicPose.bagGlyphW / Math.max(0.45, bagAnatomy.bodySpanFrac);
                const handleTopOffsetSvg = Math.min(
                  68,
                  renderedSchematicPose.bagGlyphH *
                    (bagAnatomy.bodyTopFrac / Math.max(0.28, 1 - bagAnatomy.bodyTopFrac))
                );
                const cutoutTopSvg = renderedSchematicPose.bagY - handleTopOffsetSvg;
                return (
                  <div
                    data-testid="strap-drop-bag-glyph"
                    className="pointer-events-none absolute z-20 flex items-start justify-center"
                    style={{
                      left: `${(renderedSchematicPose.bagCenterX / STRAP_SCHEMATIC_VIEWBOX.width) * 100}%`,
                      top: `${(cutoutTopSvg / STRAP_SCHEMATIC_VIEWBOX.height) * 100}%`,
                      width: `${(imgWidthSvg / STRAP_SCHEMATIC_VIEWBOX.width) * 100}%`,
                      transform: `translateX(-50%) rotate(${renderedSchematicPose.bagRotateDeg.toFixed(2)}deg)`,
                      transformOrigin: '50% 25%',
                    }}
                  >
                    <img
                      src={bagCutoutSrc ?? rawBagSrc}
                      alt={`${product.name} in ${selectedVariant.colorName} (${renderedSchematicPose.carry} carry)`}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(17,17,17,0.16)]"
                    />
                  </div>
                );
              })()}

              {/* Layer 4: Delicate Architectural Routing Straps, Caliper & Dimension Readout */}
              <svg
                data-testid="strap-drop-svg"
                data-carry={renderedSchematicPose.carry}
                viewBox={`0 0 ${STRAP_SCHEMATIC_VIEWBOX.width} ${STRAP_SCHEMATIC_VIEWBOX.height}`}
                className="pointer-events-none absolute inset-0 z-30 h-full w-full"
                role="img"
                aria-label={`${product.name} strap drop architectural diagram`}
              >
                {/* Hairline Routing Geometry */}
                <g data-testid="strap-drop-strands">
                  {renderedSchematicPose.carry !== 'hand' && (
                    <path
                      data-testid="strap-drop-strand-a"
                      d={formatCubicBezierPath(renderedSchematicPose.strandA)}
                      fill="none"
                      stroke="rgba(17,17,17,0.48)"
                      strokeWidth="1.1"
                      strokeDasharray={renderedSchematicPose.carry === 'crossbody' ? '3.5 2.5' : 'none'}
                      strokeLinecap="round"
                    />
                  )}
                  {renderedSchematicPose.carry === 'shoulder' && (
                    <path
                      data-testid="strap-drop-strand-b"
                      d={formatCubicBezierPath(renderedSchematicPose.strandB)}
                      fill="none"
                      stroke="rgba(17,17,17,0.32)"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  )}
                  <circle
                    data-testid="strap-drop-origin"
                    cx={renderedSchematicPose.originX}
                    cy={renderedSchematicPose.originY}
                    r="2.6"
                    fill="#FFFFFF"
                    stroke="#111111"
                    strokeWidth="1.15"
                  />
                  {renderedSchematicPose.carry !== 'hand' && (
                    <circle
                      cx={renderedSchematicPose.bagCenterX}
                      cy={renderedSchematicPose.bagY}
                      r="2.0"
                      fill="#FFFFFF"
                      stroke="rgba(17,17,17,0.75)"
                      strokeWidth="1"
                    />
                  )}
                </g>

                {/* Calibrated Vertical Drop Caliper (Metric + Inches) */}
                <line
                  x1="246"
                  y1={renderedSchematicPose.caliperTopY}
                  x2="246"
                  y2={renderedSchematicPose.caliperBotY}
                  stroke="#111111"
                  strokeWidth="0.95"
                />
                <line
                  x1="240"
                  y1={renderedSchematicPose.caliperTopY}
                  x2="252"
                  y2={renderedSchematicPose.caliperTopY}
                  stroke="#111111"
                  strokeWidth="0.95"
                />
                <line
                  x1="240"
                  y1={renderedSchematicPose.caliperBotY}
                  x2="252"
                  y2={renderedSchematicPose.caliperBotY}
                  stroke="#111111"
                  strokeWidth="0.95"
                />
                <text
                  data-testid="strap-drop-cm-readout"
                  x="257"
                  y={
                    (renderedSchematicPose.caliperTopY + renderedSchematicPose.caliperBotY) / 2 - 1
                  }
                  fontSize="10"
                  fontWeight="500"
                  fill="#111111"
                >
                  {renderedSchematicPose.dropCm} cm
                </text>
                <text
                  x="257"
                  y={
                    (renderedSchematicPose.caliperTopY + renderedSchematicPose.caliperBotY) / 2 + 10
                  }
                  fontSize="8.5"
                  fill="#737373"
                >
                  ({cmToInchesLabel(renderedSchematicPose.dropCm)})
                </text>

                {/* Stature Calibration Footnote */}
                <text x="12" y="269" fontSize="7.5" fill="#737373" letterSpacing="0.8">
                  REF. FIGURE {statureCm} CM
                </text>
              </svg>
            </div>

            {/* Quiet Strap Drop Summary */}
            <div className="md:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CarryModeSelector
                  options={allowedCarryOptions}
                  activeId={effectiveDiagramCarry}
                  onSelect={(nextCarry) => setDiagramCarry(nextCarry)}
                  testIdPrefix="strap-drop-carry"
                />

                <div className="flex items-center gap-3 text-xs">
                  {STATURE_OPTIONS.map((opt) => (
                    <button
                      key={opt.cm}
                      type="button"
                      onClick={() => handleChangeStature(opt.cm)}
                      className={`font-mono-tabular pb-0.5 cursor-pointer transition-colors ${
                        statureCm === opt.cm
                          ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                          : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <dl
                className="divide-y border-y text-xs"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                {strapDrops.crossbodyDropMinCm !== null &&
                  strapDrops.crossbodyDropMaxCm !== null && (
                    <div
                      className={`flex items-baseline justify-between py-4 gap-4 transition-opacity duration-200 ${
                        effectiveDiagramCarry === 'crossbody' ? 'opacity-100' : 'opacity-50'
                      }`}
                    >
                      <dt className="text-[var(--pb-text-secondary)]">Crossbody</dt>
                      <dd className="font-mono-tabular text-[var(--pb-accent)] text-right">
                        {strapDrops.crossbodyDropMinCm}–{strapDrops.crossbodyDropMaxCm} cm
                        {strapDrops.landingZoneByCarry.crossbody && (
                          <>
                            {' '}
                            ·{' '}
                            <span className="font-sans text-[var(--pb-text-muted)]">
                              {strapDrops.landingZoneByCarry.crossbody}
                            </span>
                          </>
                        )}
                      </dd>
                    </div>
                  )}

                {strapDrops.shoulderDropCm !== null && (
                  <div
                    className={`flex items-baseline justify-between py-4 gap-4 transition-opacity duration-200 ${
                      effectiveDiagramCarry === 'shoulder' ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    <dt className="text-[var(--pb-text-secondary)]">Shoulder</dt>
                    <dd className="font-mono-tabular text-[var(--pb-accent)] text-right">
                      {strapDrops.shoulderDropCm} cm ({cmToInchesLabel(strapDrops.shoulderDropCm)})
                    </dd>
                  </div>
                )}

                <div
                  className={`flex items-baseline justify-between py-4 gap-4 transition-opacity duration-200 ${
                    effectiveDiagramCarry === 'hand' ? 'opacity-100' : 'opacity-50'
                  }`}
                >
                  <dt className="text-[var(--pb-text-secondary)]">Top Handle</dt>
                  <dd className="font-mono-tabular text-[var(--pb-accent)] text-right">
                    {strapDrops.handleDropCm !== null
                      ? `${strapDrops.handleDropCm} cm (${cmToInchesLabel(strapDrops.handleDropCm)})`
                      : strapDrops.landingZoneByCarry.hand}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-[var(--pb-text-muted)] leading-relaxed">
                {strapDrops.adjustabilityLabel}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Curated Luxury Editorial "What Fits" Specification & Archive Comparison Shelf */}
      {activeTab === 'volume' && (
        <div
          data-testid="volumetric-capacity-panel"
          className="px-6 py-7 sm:px-9 sm:py-8 space-y-8"
        >
          {/* Editorial Capacity Overview: Sculpted Studio Silhouette + Tailored Essentials Spec Table */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <div
                className="aspect-[4/3.6] w-full bg-[#F7F6F3] border flex items-center justify-center p-7 sm:p-8"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                <img
                  src={bagCutoutSrc ?? rawBagSrc}
                  alt={`${product.name}, ${selectedVariant.colorName}`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_12px_18px_rgba(17,17,17,0.12)]"
                />
              </div>

              <div className="flex items-baseline justify-between gap-3 pt-0.5">
                <span className="text-xs font-medium text-[var(--pb-accent)]">
                  {plainSizeCategory}
                </span>
                <span className="font-mono-tabular text-[11px] text-[var(--pb-text-muted)]">
                  {metrics.widthCm} × {metrics.heightCm} × {metrics.depthCm} cm
                </span>
              </div>
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                  Interior Capacity
                </p>
                <p className="font-display text-lg text-[var(--pb-accent)] leading-snug text-balance">
                  {product.fitsInside || 'Sized comfortably for everyday essentials.'}
                </p>
              </div>

              <dl
                className="divide-y border-y text-xs"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                {volumetric.packableItems.map((item) => {
                  const shortLabel =
                    item.id === 'phone'
                      ? '6.7" Smartphone'
                      : item.id === 'wallet-keys'
                      ? 'Cardholder & Keys'
                      : item.id === 'eyewear'
                      ? 'Sunglasses Case'
                      : item.id === 'flask'
                      ? '500 ml Water Bottle'
                      : item.id === 'tablet11'
                      ? '11" Tablet'
                      : '14" Laptop';

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-4 py-3 ${
                        item.fits ? 'text-[var(--pb-accent)]' : 'text-[var(--pb-text-muted)] opacity-55'
                      }`}
                    >
                      <dt className="flex items-baseline gap-2.5 min-w-0">
                        <span className="font-normal truncate">{shortLabel}</span>
                        <span className="hidden sm:inline font-mono-tabular text-[10px] text-[var(--pb-text-muted)]">
                          {item.dimensionsLabel}
                        </span>
                      </dt>
                      <dd className="shrink-0 flex items-center gap-1.5 text-[11px]">
                        {item.fits ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                            <span>Fits</span>
                          </>
                        ) : (
                          <>
                            <Minus className="w-3 h-3 opacity-60" aria-hidden="true" />
                            <span className="text-[var(--pb-text-muted)]">Too large</span>
                          </>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>

          {/* Museum Shelf Comparison — Real Sculpted Silhouettes at Calibrated Scale */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                Relative scale beside signature silhouettes
              </p>
              <span className="font-mono-tabular text-[11px] text-[var(--pb-text-muted)]">
                1:1 width proportion
              </span>
            </div>

            <div
              className="border bg-[#F7F6F3] px-4 py-6 sm:px-7 sm:py-7"
              style={{ borderColor: 'var(--pb-border)', containerType: 'inline-size' }}
            >
              <div className="flex items-end justify-between gap-2 sm:gap-5">
                {silhouetteShelf.map((entry) => (
                  <HouseShelfSilhouette
                    key={entry.handle}
                    entry={entry}
                    bodyScaleCqwPerCm={bodyScaleCqwPerCm}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
