import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Download, ImagePlus, Loader2, RotateCcw, Sparkles, Video } from 'lucide-react';
import { ProductItem, ProductVariant } from '../types/store';

interface VirtualTryOnPanelProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
  onSelectVariant?: (variantId: string) => void;
}

type CarryStyle = 'crossbody' | 'shoulder' | 'hand';
type SourceMode = 'camera' | 'studio' | 'upload';

const STUDIO_MODELS = [
  { id: 'look-a', label: 'Model A', src: '/catalog/fit-model-01.jpg' },
  { id: 'look-b', label: 'Model B', src: '/catalog/fit-model-02.jpg' },
] as const;

const CARRY_OPTIONS: { id: CarryStyle; label: string }[] = [
  { id: 'crossbody', label: 'Crossbody' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'hand', label: 'Hand Carry' },
];

function pickStandardAspectRatio(width: number, height: number): string {
  const ratio = width / Math.max(1, height);
  if (ratio > 1.2) return '4:3';
  if (ratio < 0.85) return '3:4';
  return '1:1';
}

async function imageElementToJpegDataUrl(
  source: HTMLImageElement | HTMLVideoElement,
  mirrorHorizontally = false,
  maxDimension = 1080
): Promise<{ dataUrl: string; aspectRatio: string }> {
  const rawW =
    source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth || source.width;
  const rawH =
    source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight || source.height;

  const scale = Math.min(1, maxDimension / Math.max(rawW, rawH, 1));
  const targetW = Math.max(1, Math.round(rawW * scale));
  const targetH = Math.max(1, Math.round(rawH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas.');
  }

  ctx.save();
  if (mirrorHorizontally) {
    ctx.translate(targetW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, targetW, targetH);
  ctx.restore();

  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.9),
    aspectRatio: pickStandardAspectRatio(targetW, targetH),
  };
}

async function urlToJpegDataUrl(url: string): Promise<{ dataUrl: string; aspectRatio: string }> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not load model portrait.'));
    img.src = url;
  });
  return imageElementToJpegDataUrl(img, false, 1080);
}

async function fileToJpegDataUrl(file: File): Promise<{ dataUrl: string; aspectRatio: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not read uploaded photo.'));
      img.src = objectUrl;
    });
    return await imageElementToJpegDataUrl(img, false, 1080);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function VirtualTryOnPanel({
  product,
  selectedVariant,
  onSelectVariant,
}: VirtualTryOnPanelProps) {
  const [sourceMode, setSourceMode] = useState<SourceMode>('camera');
  const [carryStyle, setCarryStyle] = useState<CarryStyle>('crossbody');
  const [studioModelIdx, setStudioModelIdx] = useState<number>(0);

  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [cameraUnavailable, setCameraUnavailable] = useState<boolean>(false);

  // Captured/uploaded portrait + synthesized worn result
  const [portraitDataUrl, setPortraitDataUrl] = useState<string | null>(null);
  const [portraitAspect, setPortraitAspect] = useState<string>('3:4');
  const [fittedImageUrl, setFittedImageUrl] = useState<string | null>(null);
  const [showingOriginal, setShowingOriginal] = useState<boolean>(false);

  const [isFitting, setIsFitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const variantFrame =
    product.images[selectedVariant.preferredFrameIndex] ??
    product.images.find((f) => f.kind === 'studio') ??
    product.images[0];
  const bagStudioUrl = variantFrame?.url || product.images[0]?.url || '';
  const activeStudioModel = STUDIO_MODELS[studioModelIdx % STUDIO_MODELS.length];

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  // Open mirrored selfie camera when in live camera view without a captured portrait yet
  useEffect(() => {
    let cancelled = false;

    async function openCamera() {
      if (sourceMode !== 'camera' || portraitDataUrl) {
        stopCamera();
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraUnavailable(true);
        setSourceMode('studio');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1200 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        if (!cancelled) {
          setCameraReady(true);
          setCameraUnavailable(false);
        }
      } catch {
        if (!cancelled) {
          setCameraUnavailable(true);
          setSourceMode('studio');
        }
      }
    }

    openCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [sourceMode, portraitDataUrl, stopCamera]);

  // Abort in-flight synthesis when unmounted
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runGeminiTryOn = useCallback(
    async (params: {
      personDataUrl: string;
      aspectRatio: string;
      variant: ProductVariant;
      carry: CarryStyle;
    }) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const reqId = ++activeRequestIdRef.current;

      const targetFrame =
        product.images[params.variant.preferredFrameIndex] ??
        product.images.find((f) => f.kind === 'studio') ??
        product.images[0];
      const bagPath = targetFrame?.url || product.images[0]?.url;

      if (!bagPath) {
        setErrorMessage('Studio photograph for this color is unavailable.');
        return;
      }

      setIsFitting(true);
      setErrorMessage(null);
      setShowingOriginal(false);

      try {
        const response = await fetch('/api/try-on', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            personImageBase64: params.personDataUrl,
            personMimeType: 'image/jpeg',
            bagImagePath: bagPath,
            bagName: product.name,
            colorName: params.variant.colorName,
            dimensions: product.dimensions,
            carryStyle: params.carry,
            aspectRatio: params.aspectRatio,
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          imageUrl?: string;
          error?: string;
        };

        if (reqId !== activeRequestIdRef.current) return;

        if (!response.ok || !payload.imageUrl) {
          throw new Error(
            payload.error || 'Could not fit the bag onto this photo. Please try another frame.'
          );
        }

        setFittedImageUrl(payload.imageUrl);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        if (reqId !== activeRequestIdRef.current) return;
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate your try-on right now.'
        );
      } finally {
        if (reqId === activeRequestIdRef.current) {
          setIsFitting(false);
        }
      }
    },
    [product.dimensions, product.images, product.name]
  );

  // Instant one-tap camera shutter -> capture & wear bag via Gemini
  const handleShutterTryOn = async () => {
    const vid = videoRef.current;
    if (!vid || vid.videoWidth <= 0) return;
    try {
      const { dataUrl, aspectRatio } = await imageElementToJpegDataUrl(vid, true, 1080);
      setPortraitDataUrl(dataUrl);
      setPortraitAspect(aspectRatio);
      setFittedImageUrl(null);
      stopCamera();
      await runGeminiTryOn({
        personDataUrl: dataUrl,
        aspectRatio,
        variant: selectedVariant,
        carry: carryStyle,
      });
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to capture camera frame.');
    }
  };

  // Try selected bag & carry style onto Studio Model A / B
  const handleFitStudioModel = async () => {
    try {
      setErrorMessage(null);
      const { dataUrl, aspectRatio } = await urlToJpegDataUrl(activeStudioModel.src);
      setPortraitDataUrl(dataUrl);
      setPortraitAspect(aspectRatio);
      setFittedImageUrl(null);
      await runGeminiTryOn({
        personDataUrl: dataUrl,
        aspectRatio,
        variant: selectedVariant,
        carry: carryStyle,
      });
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to prepare model look.');
    }
  };

  // Upload user's outfit portrait & immediately run Gemini try-on
  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { dataUrl, aspectRatio } = await fileToJpegDataUrl(file);
      setSourceMode('upload');
      setPortraitDataUrl(dataUrl);
      setPortraitAspect(aspectRatio);
      setFittedImageUrl(null);
      stopCamera();
      await runGeminiTryOn({
        personDataUrl: dataUrl,
        aspectRatio,
        variant: selectedVariant,
        carry: carryStyle,
      });
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not read selected image.');
    }
  };

  const handleSelectCarry = async (nextCarry: CarryStyle) => {
    setCarryStyle(nextCarry);
    if (portraitDataUrl) {
      await runGeminiTryOn({
        personDataUrl: portraitDataUrl,
        aspectRatio: portraitAspect,
        variant: selectedVariant,
        carry: nextCarry,
      });
    }
  };

  const handleSelectColor = async (variant: ProductVariant) => {
    onSelectVariant?.(variant.id);
    if (portraitDataUrl) {
      await runGeminiTryOn({
        personDataUrl: portraitDataUrl,
        aspectRatio: portraitAspect,
        variant,
        carry: carryStyle,
      });
    }
  };

  const handleResetToLive = () => {
    abortControllerRef.current?.abort();
    setIsFitting(false);
    setErrorMessage(null);
    setFittedImageUrl(null);
    setPortraitDataUrl(null);
    setShowingOriginal(false);
    if (!cameraUnavailable) {
      setSourceMode('camera');
    } else {
      setSourceMode('studio');
    }
  };

  const activeDisplaySrc =
    showingOriginal && portraitDataUrl
      ? portraitDataUrl
      : fittedImageUrl || portraitDataUrl || (sourceMode === 'studio' ? activeStudioModel.src : null);

  return (
    <div data-testid="virtual-tryon-panel" className="flex flex-col bg-[#111111] text-white">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileSelected}
      />

      {/* Primary Viewfinder / Portrait Result Stage */}
      <div className="relative aspect-[4/4.4] sm:aspect-[4/3.6] w-full overflow-hidden bg-[#141414] select-none">
        {activeDisplaySrc ? (
          <img
            src={activeDisplaySrc}
            alt={
              fittedImageUrl && !showingOriginal
                ? `${product.name} in ${selectedVariant.colorName} worn`
                : 'Try on portrait preview'
            }
            className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
              isFitting ? 'opacity-65' : 'opacity-100'
            }`}
          />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="h-full w-full object-cover object-center"
            style={{
              transform: 'scaleX(-1)',
              opacity: cameraReady ? 1 : 0,
            }}
          />
        )}

        {/* Camera permission / connecting fallback */}
        {!activeDisplaySrc && sourceMode === 'camera' && !cameraReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6 bg-[#141414]">
            <Video className="w-6 h-6 text-white/70 stroke-[1.5]" aria-hidden="true" />
            <p className="text-xs text-white/80">Opening your camera…</p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs underline underline-offset-4 text-white hover:opacity-75 cursor-pointer"
              >
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('studio')}
                className="text-xs underline underline-offset-4 text-white/70 hover:text-white cursor-pointer"
              >
                Use Studio Model
              </button>
            </div>
          </div>
        )}

        {/* Top Minimal Utility Bar */}
        <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 pb-7 bg-gradient-to-b from-black/70 via-black/30 to-transparent text-[11px]">
          <div className="flex items-center gap-3">
            {bagStudioUrl && (
              <div className="flex items-center gap-2 bg-black/55 px-2 py-1 backdrop-blur-xs border border-white/15">
                <img
                  src={bagStudioUrl}
                  alt={product.name}
                  className="h-7 w-7 object-contain bg-white"
                />
                <span className="text-white/90 font-medium pr-1 max-w-[140px] truncate">
                  {selectedVariant.colorName}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              <span>Upload Photo</span>
            </button>

            {sourceMode === 'studio' && !portraitDataUrl ? (
              <>
                <button
                  type="button"
                  onClick={() => setStudioModelIdx((i) => (i + 1) % STUDIO_MODELS.length)}
                  className="text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Switch Model
                </button>
                {!cameraUnavailable && (
                  <button
                    type="button"
                    onClick={() => setSourceMode('camera')}
                    className="text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Camera
                  </button>
                )}
              </>
            ) : !portraitDataUrl ? (
              <button
                type="button"
                onClick={() => setSourceMode('studio')}
                className="text-white/80 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Studio Model
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetToLive}
                className="inline-flex items-center gap-1 text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 stroke-[1.5]" aria-hidden="true" />
                <span>{cameraUnavailable ? 'Studio Model' : 'Retake'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Fitting Progress Overlay */}
        {isFitting && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center bg-black/35">
            <Loader2 className="w-7 h-7 animate-spin text-white" aria-hidden="true" />
            <p className="text-xs tracking-[0.04em] text-white">
              Fitting {product.name} in {selectedVariant.colorName}…
            </p>
            <p className="text-[11px] text-white/70 max-w-xs">
              Draping strap and leather silhouette naturally onto your outfit.
            </p>
          </div>
        )}

        {/* Inline API Error Notice */}
        {errorMessage && !isFitting && (
          <div
            role="alert"
            className="absolute inset-x-4 top-16 z-30 border border-white/20 bg-black/88 px-4 py-3 text-xs text-white flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-white/90 leading-relaxed flex-1 min-w-[200px]">{errorMessage}</p>
            {portraitDataUrl && (
              <button
                type="button"
                onClick={() =>
                  runGeminiTryOn({
                    personDataUrl: portraitDataUrl,
                    aspectRatio: portraitAspect,
                    variant: selectedVariant,
                    carry: carryStyle,
                  })
                }
                className="border border-white px-3 py-1.5 text-[11px] font-medium hover:bg-white hover:text-[#111111] transition-colors cursor-pointer shrink-0"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        {/* Bottom Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pt-9 pb-4 bg-gradient-to-t from-black/85 via-black/50 to-transparent space-y-3">
          {/* Carry Style Selector + Before/After Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              {CARRY_OPTIONS.map((option) => {
                const active = carryStyle === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isFitting}
                    onClick={() => handleSelectCarry(option.id)}
                    className={`cursor-pointer transition-opacity disabled:opacity-50 ${
                      active
                        ? 'text-white font-medium underline underline-offset-4'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {fittedImageUrl && portraitDataUrl && (
              <button
                type="button"
                onClick={() => setShowingOriginal((prev) => !prev)}
                className="text-[11px] text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                {showingOriginal ? 'Show Fitted Bag' : 'Compare Original'}
              </button>
            )}
          </div>

          {/* Colorway Swatches + Primary Try It On Action */}
          <div className="flex items-center justify-between gap-4">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-no-scrollbar py-1"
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
                    disabled={!onSelectVariant || isFitting}
                    onClick={() => handleSelectColor(variant)}
                    title={variant.colorName}
                    aria-label={`Try on ${variant.colorName}`}
                    className={`h-8 w-8 shrink-0 rounded-full border-2 transition-transform cursor-pointer disabled:opacity-50 ${
                      active ? 'border-white scale-110' : 'border-white/40 opacity-80 hover:opacity-100'
                    }`}
                    style={{ background: swatchBg }}
                  />
                );
              })}
            </div>

            {fittedImageUrl ? (
              <a
                href={fittedImageUrl}
                download={`${product.handle}-${selectedVariant.colorName.toLowerCase().replace(/\s+/g, '-')}-tryon.png`}
                className="inline-flex items-center gap-2 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] hover:bg-white/90 shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save Look</span>
              </a>
            ) : sourceMode === 'camera' && !portraitDataUrl ? (
              <button
                type="button"
                disabled={!cameraReady || isFitting}
                onClick={handleShutterTryOn}
                aria-label="Take photo and try on bag"
                className="inline-flex items-center gap-2.5 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] hover:bg-white/90 disabled:opacity-45 cursor-pointer shrink-0"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try it on</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isFitting}
                onClick={() =>
                  portraitDataUrl
                    ? runGeminiTryOn({
                        personDataUrl: portraitDataUrl,
                        aspectRatio: portraitAspect,
                        variant: selectedVariant,
                        carry: carryStyle,
                      })
                    : handleFitStudioModel()
                }
                className="inline-flex items-center gap-2 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] hover:bg-white/90 disabled:opacity-45 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try it on</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
