import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Loader2, RotateCcw, SlidersHorizontal, Sun, Video } from 'lucide-react';
import { ProductItem, ProductVariant } from '../types/store';
import { useTransparentCutout } from '../utils/cutoutFilter';
import {
  composeLiveMirrorFrame,
  computeMediaStageRect,
  mapMediaLandmarkToStage,
  MirrorCompositorBuffers,
} from '../utils/mirrorCanvasRenderer';
import {
  CarrySide,
  CarryStyle,
  computeMirrorPlacementAnchor,
  createInitialShoulderAnchor,
  DEFAULT_MIRROR_FIT_ADJUSTMENT,
  getDefaultMirrorCarryStyle,
  LIGHTING_MOODS,
  LightingMoodId,
  MirrorFitAdjustment,
  MirrorTrackingQuality,
  PoseLandmarkPoint,
  ShoulderAnchorState,
} from '../utils/mirrorTracking';
import { MirrorWebGLBagRenderer } from '../utils/mirrorWebGLBag';
import {
  evaluateTryOn3DProductSupport,
  loadTryOn3DBagAsset,
  TryOn3DBagAsset,
} from '../utils/tryOn3DBagLoader';
import { getAllowedCarryModes, MannequinCarryPreset } from '../utils/proportionGuide';
const GlbReviewViewer = lazy(() =>
  import('./GlbReviewViewer').then((module) => ({ default: module.GlbReviewViewer }))
);

interface VirtualTryOnPanelProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
  onSelectVariant?: (variantId: string) => void;
}

type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'live'
  | 'denied'
  | 'not-found'
  | 'in-use'
  | 'timeout'
  | 'unsupported'
  | 'error';

interface PoseLandmarkerLike {
  detectForVideo: (
    videoFrame: HTMLVideoElement,
    timestampMs: number
  ) => {
    landmarks?: PoseLandmarkPoint[][];
    segmentationMasks?: Array<{
      width: number;
      height: number;
      hasFloat32Array?: () => boolean;
      getAsFloat32Array: () => Float32Array;
      close?: () => void;
    }>;
    close?: () => void;
  };
  close?: () => void;
}

const CARRY_LABELS: Record<MannequinCarryPreset, string> = {
  hand: 'Hand',
  shoulder: 'Shoulder',
  crossbody: 'Crossbody',
};

const LIGHTING_LIST = [
  LIGHTING_MOODS.daylight,
  LIGHTING_MOODS.warm,
  LIGHTING_MOODS.gallery,
  LIGHTING_MOODS.dusk,
] as const;

const CAMERA_INIT_TIMEOUT_MS = 7500;

function getCameraStatusCopy(status: CameraStatus): { title: string; detail: string } {
  switch (status) {
    case 'denied':
      return {
        title: 'Camera access is blocked',
        detail: 'Allow camera permission in your browser settings and press Retry Camera.',
      };
    case 'not-found':
      return {
        title: 'No camera detected',
        detail: 'Connect a camera to preview the 3D bag in real-time 1:1 scale.',
      };
    case 'in-use':
      return {
        title: 'Camera is busy',
        detail: 'Close other apps using the camera and press Retry Camera.',
      };
    case 'timeout':
      return {
        title: 'Mirror timed out while opening',
        detail: 'Your camera did not respond in time. Press Retry Camera to reconnect.',
      };
    case 'unsupported':
      return {
        title: 'Live mirror unavailable here',
        detail: 'Live camera access is unavailable in this browser context.',
      };
    case 'error':
      return {
        title: 'Could not open live mirror',
        detail: 'Check camera permissions and press Retry Camera.',
      };
    default:
      return {
        title: 'Opening live 3D mirror…',
        detail: 'Allow camera access when prompted. Frames stay 100% on-device.',
      };
  }
}

async function createMirrorPoseLandmarker(): Promise<{
  landmarker: PoseLandmarkerLike;
  supportsSegmentation: boolean;
} | null> {
  try {
    const vision = await import('@mediapipe/tasks-vision');
    const fileset = await vision.FilesetResolver.forVisionTasks('/mediapipe/wasm');
    const attempts: Array<{ delegate: 'GPU' | 'CPU'; seg: boolean }> = [
      { delegate: 'GPU', seg: true },
      { delegate: 'CPU', seg: true },
      { delegate: 'CPU', seg: false },
    ];
    for (const attempt of attempts) {
      try {
        const landmarker = (await vision.PoseLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: '/mediapipe/pose_landmarker_lite.task',
            delegate: attempt.delegate,
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.4,
          minPosePresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
          outputSegmentationMasks: attempt.seg,
        })) as unknown as PoseLandmarkerLike;
        return { landmarker, supportsSegmentation: attempt.seg };
      } catch {
        // Fallback cleanly to next backend tier
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function VirtualTryOnPanel({
  product,
  selectedVariant,
  onSelectVariant,
}: VirtualTryOnPanelProps) {
  const productSupport = useMemo(
    () => evaluateTryOn3DProductSupport(product, selectedVariant),
    [product, selectedVariant]
  );

  const allowedCarries = useMemo(
    () => getAllowedCarryModes(product.handle),
    [product.handle]
  );

  const defaultCarry = useMemo(
    () => getDefaultMirrorCarryStyle(product.handle, allowedCarries),
    [product.handle, allowedCarries]
  );

  const [carryStyle, setCarryStyle] = useState<CarryStyle>(defaultCarry);
  const [carrySide, setCarrySide] = useState<CarrySide>('right');
  const [lightingMood, setLightingMood] = useState<LightingMoodId>('daylight');
  const [fitAdjustment, setFitAdjustment] = useState<MirrorFitAdjustment>(
    DEFAULT_MIRROR_FIT_ADJUSTMENT
  );

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [cameraAttemptNonce, setCameraAttemptNonce] = useState<number>(0);
  const [trackingQuality, setTrackingQuality] = useState<MirrorTrackingQuality>('standby');
  const [assetStatus, setAssetStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [assetIsDiagnostic, setAssetIsDiagnostic] = useState<boolean>(
    productSupport.isDiagnosticPlaceholder
  );

  // Deliberately gated: this review utility is not a customer-facing control.
  const [modelReviewMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('modelReview') === '1') {
      return true;
    }
    try {
      return window.sessionStorage.getItem('pabepabe:pb14-model-review') === '1';
    } catch {
      return false;
    }
  });
  const [modelReviewOpen, setModelReviewOpen] = useState(false);
  const isFluteBostonBlackCroc =
    product.handle === 'fluet-boston' &&
    selectedVariant.colorName.trim().toLowerCase() === 'black croc';
  const closeModelReview = useCallback(() => setModelReviewOpen(false), []);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const poseLandmarkerRef = useRef<PoseLandmarkerLike | null>(null);
  const poseSupportsSegRef = useRef<boolean>(false);
  const compositorBuffersRef = useRef<MirrorCompositorBuffers | null>(null);
  if (!compositorBuffersRef.current) {
    compositorBuffersRef.current = new MirrorCompositorBuffers();
  }
  const webGLBagRef = useRef<MirrorWebGLBagRenderer | null>(null);
  const loadedAssetRef = useRef<TryOn3DBagAsset | null>(null);

  const anchorRef = useRef<ShoulderAnchorState>(
    createInitialShoulderAnchor(product.widthCm, carryStyle, carrySide)
  );
  const stageLandmarksRef = useRef<PoseLandmarkPoint[] | null>(null);
  const hasSegMaskRef = useRef<boolean>(false);

  const carryStyleRef = useRef<CarryStyle>(carryStyle);
  carryStyleRef.current = carryStyle;
  const carrySideRef = useRef<CarrySide>(carrySide);
  carrySideRef.current = carrySide;
  const lightingMoodRef = useRef<LightingMoodId>(lightingMood);
  lightingMoodRef.current = lightingMood;
  const productWidthRef = useRef<number>(product.widthCm);
  productWidthRef.current = product.widthCm;
  const fitAdjustmentRef = useRef<MirrorFitAdjustment>(fitAdjustment);
  fitAdjustmentRef.current = fitAdjustment;

  useEffect(() => {
    setCarryStyle(defaultCarry);
    setFitAdjustment(DEFAULT_MIRROR_FIT_ADJUSTMENT);
  }, [defaultCarry, product.handle]);

  // Initialize and cleanly dispose the 3D WebGL renderer once per mount
  useEffect(() => {
    try {
      webGLBagRef.current = new MirrorWebGLBagRenderer();
    } catch {
      webGLBagRef.current = null;
    }
    return () => {
      loadedAssetRef.current?.dispose();
      loadedAssetRef.current = null;
      webGLBagRef.current?.dispose();
      webGLBagRef.current = null;
    };
  }, []);

  // Load genuine GLB or Phase 1 diagnostic 3D Flute Boston model whenever product/variant changes
  useEffect(() => {
    if (!productSupport.supported) {
      webGLBagRef.current?.setAsset(null);
      loadedAssetRef.current?.dispose();
      loadedAssetRef.current = null;
      setAssetStatus('error');
      return;
    }

    const rendererInstance = webGLBagRef.current;
    if (!rendererInstance) {
      setAssetStatus('error');
      return;
    }

    let cancelled = false;
    setAssetStatus('loading');

    void loadTryOn3DBagAsset(rendererInstance.renderer, product, selectedVariant)
      .then((asset) => {
        if (cancelled) {
          asset.dispose();
          return;
        }
        const prev = loadedAssetRef.current;
        loadedAssetRef.current = asset;
        rendererInstance.setAsset(asset);
        prev?.dispose();
        setAssetIsDiagnostic(asset.isDiagnosticPlaceholder);
        setAssetStatus('ready');
      })
      .catch(() => {
        if (!cancelled) {
          setAssetStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [product, selectedVariant, productSupport.supported]);

  const activeBagFrame =
    product.images[selectedVariant.preferredFrameIndex] ??
    product.images.find((f) => f.kind === 'studio') ??
    product.images[0];
  const bagPreviewPath = activeBagFrame?.url || product.images[0]?.url;
  const bagThumbSrc = useTransparentCutout(
    activeBagFrame?.cutoutUrl ?? bagPreviewPath,
    Boolean(bagPreviewPath),
    true
  );
  const activeLightingSpec = LIGHTING_MOODS[lightingMood];

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject = null;
    }
    compositorBuffersRef.current?.clearMask();
    stageLandmarksRef.current = null;
    hasSegMaskRef.current = false;
  }, []);

  // Pre-load MediaPipe PoseLandmarker + Silhouette Segmentation
  useEffect(() => {
    if (!productSupport.supported || poseLandmarkerRef.current) return;
    let cancelled = false;
    void createMirrorPoseLandmarker().then((bundle) => {
      if (cancelled) {
        bundle?.landmarker.close?.();
        return;
      }
      if (bundle) {
        poseLandmarkerRef.current = bundle.landmarker;
        poseSupportsSegRef.current = bundle.supportsSegmentation;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [productSupport.supported]);

  useEffect(() => {
    return () => {
      poseLandmarkerRef.current?.close?.();
      poseLandmarkerRef.current = null;
    };
  }, []);

  // Open continuous portrait mirror camera stream
  useEffect(() => {
    if (!productSupport.supported) {
      stopCamera();
      setCameraStatus('idle');
      return;
    }

    let cancelled = false;
    let initTimeoutId: number | null = null;

    async function openMirrorCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus('unsupported');
        return;
      }

      setCameraStatus('requesting');

      let timedOut = false;
      initTimeoutId = window.setTimeout(() => {
        timedOut = true;
        if (!cancelled) {
          stopCamera();
          setCameraStatus('timeout');
        }
      }, CAMERA_INIT_TIMEOUT_MS);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (cancelled || timedOut) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const vid = videoRef.current;
        if (vid) {
          vid.defaultMuted = true;
          vid.muted = true;
          vid.srcObject = stream;
          await new Promise<void>((resolve) => {
            if (vid.readyState >= 2 && vid.videoWidth > 0) {
              resolve();
              return;
            }
            const onReady = () => {
              if (vid.videoWidth > 0) {
                vid.removeEventListener('loadeddata', onReady);
                vid.removeEventListener('loadedmetadata', onReady);
                resolve();
              }
            };
            vid.addEventListener('loadeddata', onReady);
            vid.addEventListener('loadedmetadata', onReady);
            window.setTimeout(() => {
              vid.removeEventListener('loadeddata', onReady);
              vid.removeEventListener('loadedmetadata', onReady);
              resolve();
            }, 3000);
          });
          await vid.play().catch(() => {});
        }

        if (cancelled || timedOut) return;
        if (initTimeoutId !== null) {
          window.clearTimeout(initTimeoutId);
          initTimeoutId = null;
        }
        setCameraStatus('live');
      } catch (err: unknown) {
        if (initTimeoutId !== null) {
          window.clearTimeout(initTimeoutId);
          initTimeoutId = null;
        }
        if (cancelled || timedOut) return;

        const name = (err as { name?: string })?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraStatus('denied');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setCameraStatus('not-found');
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          setCameraStatus('in-use');
        } else {
          setCameraStatus('error');
        }
      }
    }

    void openMirrorCamera();

    return () => {
      cancelled = true;
      if (initTimeoutId !== null) {
        window.clearTimeout(initTimeoutId);
      }
      stopCamera();
    };
  }, [cameraAttemptNonce, productSupport.supported, stopCamera]);

  // Continuous Real-Time 3D Live Mirror loop (with software-WebGL afterDraw pacing)
  useEffect(() => {
    if (cameraStatus !== 'live' || !productSupport.supported) return;

    let stopped = false;
    let rafId = 0;
    let timerId = 0;
    let lastVideoTime = -1;
    let lastDetectMs = 0;
    let lastReportedQuality: MirrorTrackingQuality = anchorRef.current.trackingQuality;

    const scheduleNext = () => {
      if (stopped) return;
      const glBag = webGLBagRef.current;
      if (glBag?.isSoftwareGl) {
        timerId = glBag.afterDraw(() => {
          if (!stopped) {
            rafId = window.requestAnimationFrame(tick);
          }
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (nowMs: number) => {
      if (stopped) return;

      const vid = videoRef.current;
      const canvas = mirrorCanvasRef.current;
      const stage = stageRef.current;
      const buffers = compositorBuffersRef.current;
      const glBag = webGLBagRef.current;

      if (
        !vid ||
        !canvas ||
        !stage ||
        !buffers ||
        vid.readyState < 2 ||
        vid.videoWidth <= 0 ||
        vid.videoHeight <= 0
      ) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const stageW = Math.max(220, stage.clientWidth);
      const stageH = Math.max(280, stage.clientHeight);
      const dpr = glBag?.isSoftwareGl ? 1 : Math.min(2, window.devicePixelRatio || 1);
      const targetPixelW = Math.round(stageW * dpr);
      const targetPixelH = Math.round(stageH * dpr);
      if (canvas.width !== targetPixelW || canvas.height !== targetPixelH) {
        canvas.width = targetPixelW;
        canvas.height = targetPixelH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const coverRect = computeMediaStageRect(
        vid.videoWidth,
        vid.videoHeight,
        stageW,
        stageH,
        'cover'
      );

      const tracker = poseLandmarkerRef.current;
      if (tracker && vid.currentTime !== lastVideoTime && nowMs - lastDetectMs >= 28) {
        lastVideoTime = vid.currentTime;
        lastDetectMs = nowMs;
        try {
          const result = tracker.detectForVideo(vid, nowMs);
          const rawPose = result.landmarks?.[0];
          if (rawPose && rawPose.length > 0) {
            stageLandmarksRef.current = rawPose.map((pt) => {
              const mapped = mapMediaLandmarkToStage(pt.x, pt.y, coverRect, stageW, stageH);
              return {
                x: mapped.x,
                y: mapped.y,
                z: pt.z,
                visibility: pt.visibility,
              };
            });
          } else {
            stageLandmarksRef.current = null;
          }

          if (poseSupportsSegRef.current && result.segmentationMasks?.[0]) {
            const mask = result.segmentationMasks[0];
            if (typeof mask.getAsFloat32Array === 'function') {
              const floatData = mask.getAsFloat32Array();
              buffers.updateSegmentationMask(mask.width, mask.height, floatData);
              hasSegMaskRef.current = true;
            }
          }
          result.close?.();
        } catch {
          // Maintain smooth continuity if tracker drops one frame
        }
      }

      const nextAnchor = computeMirrorPlacementAnchor({
        landmarks: stageLandmarksRef.current,
        bagWidthCm: productWidthRef.current,
        carryStyle: carryStyleRef.current,
        carrySide: carrySideRef.current,
        prev: anchorRef.current,
        fitAdjustment: fitAdjustmentRef.current,
      });
      anchorRef.current = nextAnchor;

      if (nextAnchor.trackingQuality !== lastReportedQuality) {
        lastReportedQuality = nextAnchor.trackingQuality;
        canvas.dataset.trackingMode = nextAnchor.trackingQuality;
        setTrackingQuality(nextAnchor.trackingQuality);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      composeLiveMirrorFrame({
        ctx,
        video: vid,
        stageW,
        stageH,
        anchor: nextAnchor,
        carryStyle: carryStyleRef.current,
        carrySide: carrySideRef.current,
        lightingMood: lightingMoodRef.current,
        buffers,
        hasSegmentationMask: hasSegMaskRef.current,
        nowMs,
        webGLBagRenderer: glBag,
      });
      ctx.restore();

      scheduleNext();
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      stopped = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [cameraStatus, productSupport.supported]);

  const handleRetryCamera = () => {
    setCameraAttemptNonce((n) => n + 1);
  };

  const handleResetFit = () => {
    setFitAdjustment(DEFAULT_MIRROR_FIT_ADJUSTMENT);
  };

  const handleSwitchToBlackCroc = () => {
    if (!onSelectVariant) return;
    const target = product.variants.find(
      (v) => v.colorName.trim().toLowerCase() === 'black croc'
    );
    if (target) {
      onSelectVariant(target.id);
    }
  };

  const cameraReady = cameraStatus === 'live';
  const cameraHasFailure =
    cameraStatus !== 'idle' && cameraStatus !== 'requesting' && cameraStatus !== 'live';
  const cameraCopy = getCameraStatusCopy(cameraStatus);
  const needsStepBack = cameraReady && trackingQuality !== 'full-pose';
  const hasFitOffset =
    fitAdjustment.shiftXPct !== 0 ||
    fitAdjustment.shiftYPct !== 0 ||
    fitAdjustment.scaleMult !== 1;

  const instructionText = (() => {
    if (!productSupport.supported) {
      return productSupport.reason || '3D live fitting unavailable for this configuration.';
    }
    if (!cameraReady) {
      return 'Live camera preview processes entirely on-device. No images are captured or uploaded.';
    }
    if (trackingQuality === 'full-pose') {
      return 'Live 3D scale active · Turn slightly to inspect gusset depth, flute hardware, and occlusion.';
    }
    return 'Step back slightly until both shoulders and upper chest enter the frame.';
  })();

  return (
    <div
      data-testid="virtual-tryon-panel"
      data-render-engine="webgl-3d-v2"
      data-diagnostic-asset={assetIsDiagnostic ? 'true' : 'false'}
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_336px] bg-white text-[var(--pb-accent)]"
    >
      {/* Left Atelier Stage: Pure On-Device Real-Time 3D Live Mirror */}
      <div className="bg-[#F4F3F0] p-4 sm:p-6 flex items-center justify-center">
        <div
          ref={stageRef}
          className="relative aspect-[3/4] max-h-[48vh] lg:max-h-[70vh] w-full max-w-[480px] overflow-hidden border bg-[#ECEAE4] select-none"
          style={{ borderColor: 'var(--pb-border)' }}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0"
          />
          <canvas
            ref={mirrorCanvasRef}
            data-testid="mirror-live-canvas"
            data-tracking-mode={trackingQuality}
            data-asset-status={assetStatus}
            className="relative z-0 block h-full w-full transition-opacity duration-300"
            style={{ opacity: productSupport.supported && cameraReady ? 1 : 0 }}
          />

          {/* Subtle Studio Lighting Vignette */}
          {productSupport.supported && (
            <div
              data-testid="mirror-lighting-overlay"
              data-mood={lightingMood}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-all duration-500"
              style={{
                background: activeLightingSpec.overlayGradient,
                boxShadow: `inset 0 1px 24px ${activeLightingSpec.rimHighlight}`,
              }}
            />
          )}

          {/* Subtle Framing Marks when awaiting shoulder tracking */}
          {productSupport.supported && needsStepBack && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute inset-5 z-20">
                <span className="absolute top-0 left-0 h-4 w-4 border-t border-l border-white/65" />
                <span className="absolute top-0 right-0 h-4 w-4 border-t border-r border-white/65" />
                <span className="absolute bottom-14 left-0 h-4 w-4 border-b border-l border-white/65" />
                <span className="absolute bottom-14 right-0 h-4 w-4 border-b border-r border-white/65" />
              </div>

              <div
                data-testid="mirror-framing-guide"
                className="absolute inset-x-0 bottom-0 z-20 border-t bg-white/95 px-4 py-3 text-center"
                style={{ borderColor: 'var(--pb-border)' }}
              >
                <p className="text-[11px] leading-snug text-[var(--pb-text-secondary)]">
                  Step back slightly until shoulders &amp; upper chest are visible
                </p>
              </div>
            </>
          )}

          {/* Non-GLB / Non-Phase-1 Product Scope Notice (Zero 2D Overlay Fallback) */}
          {!productSupport.supported && (
            <div
              data-testid="tryon-unsupported-notice"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 text-center px-6 bg-[#F4F3F0]"
            >
              <Box
                className="w-5 h-5 text-[var(--pb-text-muted)] stroke-[1.35]"
                aria-hidden="true"
              />
              <div className="space-y-1.5 max-w-[290px]">
                <p className="text-xs font-medium text-[var(--pb-accent)]">
                  3D Asset Pending for {product.name}
                </p>
                <p className="text-[11px] text-[var(--pb-text-secondary)] leading-relaxed">
                  {productSupport.reason}
                </p>
              </div>

              {productSupport.requiredColorName && onSelectVariant && (
                <button
                  type="button"
                  onClick={handleSwitchToBlackCroc}
                  className="border bg-[#111111] px-4 py-2 text-[11px] font-medium text-white hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  style={{ borderColor: 'var(--pb-accent)' }}
                >
                  Switch to {productSupport.requiredColorName}
                </button>
              )}
            </div>
          )}

          {/* Camera Connecting or Permission Recovery Overlay */}
          {productSupport.supported && !cameraReady && (
            <div
              data-testid="tryon-camera-fallback"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 text-center px-6 bg-[#F4F3F0]"
            >
              {cameraStatus === 'requesting' || cameraStatus === 'idle' ? (
                <Loader2
                  className="w-5 h-5 animate-spin text-[var(--pb-text-muted)] stroke-[1.35]"
                  aria-hidden="true"
                />
              ) : (
                <Video
                  className="w-5 h-5 text-[var(--pb-text-muted)] stroke-[1.35]"
                  aria-hidden="true"
                />
              )}

              <div className="space-y-1.5 max-w-[260px]">
                <p className="text-xs font-medium text-[var(--pb-accent)]">{cameraCopy.title}</p>
                <p className="text-[11px] text-[var(--pb-text-secondary)] leading-relaxed">
                  {cameraCopy.detail}
                </p>
              </div>

              {cameraHasFailure && (
                <button
                  type="button"
                  onClick={handleRetryCamera}
                  className="border bg-[#111111] px-4 py-2 text-[11px] font-medium text-white hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  style={{ borderColor: 'var(--pb-accent)' }}
                >
                  Retry Camera
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Live 3D Fitting Controls */}
      <aside
        className="border-t lg:border-t-0 lg:border-l bg-white p-5 sm:p-6 flex flex-col justify-between gap-5"
        style={{ borderColor: 'var(--pb-border)' }}
      >
        <div className="space-y-4">
          {/* Bag Preview & Physical Proportions */}
          <div
            data-testid="tryon-queued-piece"
            className="flex items-center gap-3.5 border-b pb-4"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <div className="h-14 w-14 shrink-0 flex items-center justify-center bg-[#F7F6F3] p-1">
              {(bagThumbSrc || bagPreviewPath) && (
                <img
                  src={bagThumbSrc || bagPreviewPath}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-medium text-[var(--pb-accent)] truncate">
                {product.name}
              </p>
              <p className="text-[11px] text-[var(--pb-text-secondary)] truncate">
                {selectedVariant.colorName}
              </p>
              <p className="font-mono-tabular text-[11px] text-[var(--pb-text-muted)]">
                {product.dimensions}
              </p>
              {assetIsDiagnostic && productSupport.supported && (
                <p
                  data-testid="diagnostic-model-notice"
                  className="text-[10px] uppercase tracking-[0.06em] text-[var(--pb-text-muted)] pt-0.5"
                >
                  Phase 1 3D Diagnostic Model
                </p>
              )}

              {modelReviewMode && isFluteBostonBlackCroc && (
                <button
                  type="button"
                  data-testid="open-flute-boston-model-review"
                  onClick={() => setModelReviewOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 border border-[var(--pb-border)] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.07em] text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] hover:border-[var(--pb-accent)]"
                >
                  <Box className="h-3 w-3" aria-hidden="true" />
                  Inspect 3D model
                </button>
              )}
            </div>
          </div>

          {/* Colorway Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                Colorway
              </span>
              <span className="text-[var(--pb-text-secondary)] truncate max-w-[170px]">
                {selectedVariant.colorName}
              </span>
            </div>
            <div
              className="flex flex-wrap items-center gap-2 py-0.5"
              role="group"
              aria-label="Colorways"
            >
              {product.variants.map((variant) => {
                const active = variant.id === selectedVariant.id;
                const swatchBg = variant.hexSecondary
                  ? `linear-gradient(135deg, ${variant.hex} 50%, ${variant.hexSecondary} 50%)`
                  : variant.hex;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={!onSelectVariant}
                    onClick={() => onSelectVariant?.(variant.id)}
                    title={variant.colorName}
                    aria-label={`Try on ${variant.colorName}`}
                    className={`h-6 w-6 shrink-0 rounded-full border transition-transform cursor-pointer disabled:opacity-45 ${
                      active
                        ? 'border-[#111111] ring-1 ring-[#111111] ring-offset-2'
                        : 'border-black/20 opacity-85 hover:opacity-100'
                    }`}
                    style={{ background: swatchBg }}
                  />
                );
              })}
            </div>
          </div>

          {/* Carry Posture */}
          <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--pb-border)' }}>
            <span className="block text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
              Carry
            </span>
            {allowedCarries.length === 1 ? (
              <span
                data-testid="tryon-carry-single"
                className="text-xs font-medium text-[var(--pb-accent)]"
              >
                {CARRY_LABELS[allowedCarries[0]]} carry only
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-4 text-xs" role="group" aria-label="Carry style">
                {allowedCarries.map((mode) => {
                  const active = carryStyle === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCarryStyle(mode)}
                      className={`pb-0.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                          : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                      }`}
                    >
                      {CARRY_LABELS[mode]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Side & Left/Right Fitting Adjustments */}
          <div
            className="space-y-3.5 border-t pt-4 text-xs"
            style={{ borderColor: 'var(--pb-border)' }}
          >
            <div className="flex items-center justify-between gap-3" role="group" aria-label="Shoulder side">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                Side
              </span>
              <div className="flex items-center gap-3.5">
                {(['left', 'right'] as const).map((side) => {
                  const active = carrySide === side;
                  return (
                    <button
                      key={side}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCarrySide(side)}
                      className={`pb-0.5 capitalize cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                          : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                      }`}
                    >
                      {side}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                  <SlidersHorizontal className="w-3 h-3 stroke-[1.35]" aria-hidden="true" />
                  <span>Fit Adjustments</span>
                </span>
                {hasFitOffset && (
                  <button
                    type="button"
                    onClick={handleResetFit}
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.06em] text-[var(--pb-text-secondary)] hover:text-[var(--pb-accent)] cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[var(--pb-text-secondary)]">
                  <span>Left / Right Shift</span>
                  <span className="font-mono-tabular">
                    {fitAdjustment.shiftXPct > 0
                      ? `+${fitAdjustment.shiftXPct}%`
                      : `${fitAdjustment.shiftXPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={fitAdjustment.shiftXPct}
                  onChange={(e) =>
                    setFitAdjustment((prev) => ({
                      ...prev,
                      shiftXPct: Number(e.target.value),
                    }))
                  }
                  aria-label="Left or right horizontal fit offset"
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[var(--pb-text-secondary)]">
                  <span>Height Offset</span>
                  <span className="font-mono-tabular">
                    {fitAdjustment.shiftYPct > 0
                      ? `+${fitAdjustment.shiftYPct}%`
                      : `${fitAdjustment.shiftYPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={fitAdjustment.shiftYPct}
                  onChange={(e) =>
                    setFitAdjustment((prev) => ({
                      ...prev,
                      shiftYPct: Number(e.target.value),
                    }))
                  }
                  aria-label="Vertical height fit offset"
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[var(--pb-text-secondary)]">
                  <span>Fine Scale</span>
                  <span className="font-mono-tabular">
                    {Math.round(fitAdjustment.scaleMult * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={85}
                  max={115}
                  step={1}
                  value={Math.round(fitAdjustment.scaleMult * 100)}
                  onChange={(e) =>
                    setFitAdjustment((prev) => ({
                      ...prev,
                      scaleMult: Number(e.target.value) / 100,
                    }))
                  }
                  aria-label="Fine 3D scale calibration"
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-2 border-t pt-3.5" style={{ borderColor: 'var(--pb-border)' }}>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-[var(--pb-text-muted)]">
                <Sun className="w-3 h-3 stroke-[1.35]" aria-hidden="true" />
                <span>Atelier Light</span>
              </span>
              <div className="flex flex-wrap items-center gap-3.5" role="group" aria-label="Mirror lighting">
                {LIGHTING_LIST.map((mood) => {
                  const active = lightingMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setLightingMood(mood.id)}
                      className={`pb-0.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-b border-[var(--pb-accent)] text-[var(--pb-accent)] font-medium'
                          : 'text-[var(--pb-text-muted)] hover:text-[var(--pb-accent)]'
                      }`}
                    >
                      {mood.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Pure On-Device Guidance (Zero Capture / Zero Upload) */}
        <div className="space-y-1.5 border-t pt-4" style={{ borderColor: 'var(--pb-border)' }}>
          <p
            data-testid="tryon-instruction-bar"
            className="text-[11px] text-[var(--pb-text-secondary)] leading-relaxed"
          >
            {instructionText}
          </p>
        </div>
      </aside>

      {modelReviewOpen && isFluteBostonBlackCroc && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 text-xs text-white">
              Opening 3D review…
            </div>
          }
        >
          <GlbReviewViewer onClose={closeModelReview} />
        </Suspense>
      )}
    </div>
  );
}
