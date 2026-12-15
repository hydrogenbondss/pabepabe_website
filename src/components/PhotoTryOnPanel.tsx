import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { AlertCircle, Camera, Download, ImagePlus, LoaderCircle, RefreshCw, Upload, X } from 'lucide-react';
import type { ProductItem, ProductVariant } from '../types/store';

interface PhotoTryOnPanelProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
  onOpenPrivacy: () => void;
}

type TryOnState = 'idle' | 'starting' | 'processing' | 'complete';

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read this image. Please try another photo.'));
    reader.readAsDataURL(blob);
  });
}

async function preparePhoto(file: Blob): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG or WebP image.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('This photo is too large. Please choose an image under 20 MB.');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image format could not be opened. Please use JPG, PNG or WebP.');
  }

  try {
    const maxSide = 1440;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare this photo.');
    context.drawImage(bitmap, 0, 0, width, height);

    const compressed = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('Could not compress this photo.'))),
        'image/jpeg',
        0.84
      );
    });
    if (compressed.size > 2.8 * 1024 * 1024) {
      throw new Error('This photo is still too large after compression. Please choose a smaller image.');
    }
    return await blobToDataUrl(compressed);
  } finally {
    bitmap.close();
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function PhotoTryOnPanel({
  product,
  selectedVariant,
  onOpenPrivacy,
}: PhotoTryOnPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<TryOnState>('idle');
  const [error, setError] = useState('');
  const [progressCopy, setProgressCopy] = useState('Preparing your photo…');

  const preferredFrame = selectedVariant.noArchivePhoto
    ? undefined
    : product.images[selectedVariant.preferredFrameIndex];
  const productFrame = preferredFrame?.kind === 'studio' ? preferredFrame : undefined;
  const productImageUrl = productFrame
    ? new URL(productFrame.url, window.location.origin).toString()
    : '';

  const closeCamera = useCallback(() => {
    stopStream(streamRef.current);
    streamRef.current = null;
    setCameraOpen(false);
    setCameraBusy(false);
  }, []);

  useEffect(() => {
    if (!cameraOpen || !streamRef.current || !videoRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    void videoRef.current.play().catch(() => {
      setError('The camera could not start. Please upload a photo instead.');
      closeCamera();
    });
  }, [cameraOpen, closeCamera]);

  useEffect(() => {
    return () => stopStream(streamRef.current);
  }, []);

  useEffect(() => {
    closeCamera();
    setPhoto(null);
    setResult(null);
    setConsent(false);
    setState('idle');
    setError('');
  }, [product.id, selectedVariant.id, closeCamera]);

  const choosePhoto = useCallback((nextPhoto: string) => {
    closeCamera();
    setPhoto(nextPhoto);
    setResult(null);
    setConsent(false);
    setState('idle');
    setError('');
  }, [closeCamera]);

  const openCamera = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera capture is not available in this browser. Please upload a photo instead.');
      return;
    }
    setCameraBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setError('Camera permission was not granted or no camera was found. You can upload a photo instead.');
    } finally {
      setCameraBusy(false);
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      setError('The camera is not ready yet. Please try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1440 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      setError('Your browser could not capture this photo.');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    if (!blob) {
      setError('Your browser could not capture this photo.');
      return;
    }
    try {
      choosePhoto(await blobToDataUrl(blob));
    } catch {
      setError('Could not prepare the photo. Please try again or upload a different image.');
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    try {
      choosePhoto(await preparePhoto(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not prepare this image.');
    }
  };

  const generateTryOn = async () => {
    if (!photo || !consent || !productImageUrl || state === 'starting' || state === 'processing') return;
    setError('');
    setResult(null);
    setState('starting');
    setProgressCopy('Sending your photo securely for processing…');
    try {
      let productImageInput = productImageUrl;
      if (new URL(productImageUrl).origin === window.location.origin) {
        const productResponse = await fetch(productImageUrl, { credentials: 'same-origin' });
        if (!productResponse.ok) {
          throw new Error('The product photo could not be loaded. Please try again.');
        }
        productImageInput = await preparePhoto(await productResponse.blob());
      }

      const startResponse = await fetch('/api/try-on', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelImage: photo,
          productImage: productImageInput,
          consent: true,
        }),
      });
      const startPayload = await startResponse.json().catch(() => ({}));
      if (!startResponse.ok) {
        throw new Error(startPayload.error || 'Photo try-on is not available right now.');
      }
      if (typeof startPayload.id !== 'string') {
        throw new Error('The image service did not return a valid request.');
      }

      setState('processing');
      setProgressCopy('Creating your photo…');
      const deadline = Date.now() + 90000;
      while (Date.now() < deadline) {
        await wait(2200);
        const statusResponse = await fetch(
          `/api/try-on-status?id=${encodeURIComponent(startPayload.id)}`,
          { cache: 'no-store' }
        );
        const statusPayload = await statusResponse.json().catch(() => ({}));
        if (!statusResponse.ok) {
          throw new Error(statusPayload.error || 'Could not retrieve the generated photo.');
        }
        if (statusPayload.status === 'completed' && typeof statusPayload.image === 'string') {
          setResult(statusPayload.image);
          setState('complete');
          return;
        }
        if (statusPayload.status === 'failed') {
          throw new Error(statusPayload.error || 'The image could not be generated. Please try another photo.');
        }
        setProgressCopy(
          statusPayload.status === 'in_queue'
            ? 'Your photo is in the image queue…'
            : 'Creating your photo…'
        );
      }
      throw new Error('This is taking longer than expected. Please try again in a moment.');
    } catch (cause) {
      setState('idle');
      setError(cause instanceof Error ? cause.message : 'Photo try-on failed. Please try again.');
    }
  };

  const startAgain = () => {
    closeCamera();
    setPhoto(null);
    setResult(null);
    setConsent(false);
    setState('idle');
    setError('');
  };

  return (
    <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(250px,0.82fr)]">
      <div className="space-y-4">
        <div>
          <p className="text-sm text-[var(--pb-accent)]">A photo of you, with the piece.</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--pb-text-secondary)]">
            Take a portrait or upload one from your device. We’ll generate an image showing this bag on you.
          </p>
        </div>

        <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden border bg-[#f4f4f2] sm:min-h-[420px]" style={{ borderColor: 'var(--pb-border)' }}>
          {result ? (
            <img src={result} alt={`AI-generated photo of you with ${product.name}`} className="h-full max-h-[620px] w-full object-contain" />
          ) : cameraOpen ? (
            <video ref={videoRef} autoPlay playsInline muted className="h-full max-h-[620px] w-full object-contain" />
          ) : photo ? (
            <img src={photo} alt="Your selected photo" className="h-full max-h-[620px] w-full object-contain" />
          ) : (
            <div className="max-w-[260px] px-6 text-center">
              <ImagePlus className="mx-auto h-8 w-8 stroke-[1.2] text-[var(--pb-text-muted)]" aria-hidden="true" />
              <p className="mt-3 text-xs leading-relaxed text-[var(--pb-text-secondary)]">
                Choose a clear, well-lit photo where your shoulders and upper body are visible.
              </p>
            </div>
          )}
          {state === 'starting' || state === 'processing' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 px-6 text-center">
              <LoaderCircle className="h-7 w-7 animate-spin text-[var(--pb-accent)]" />
              <p className="text-sm text-[var(--pb-accent)]">{progressCopy}</p>
              <p className="text-xs text-[var(--pb-text-muted)]">This usually takes a short while.</p>
            </div>
          ) : null}
        </div>

        {result ? (
          <div className="flex flex-wrap gap-2">
            <a
              href={result}
              download={`pabepabe-${product.handle}-try-on.jpg`}
              className="inline-flex items-center gap-2 border px-4 py-2.5 text-xs text-[var(--pb-accent)]"
              style={{ borderColor: 'var(--pb-border)' }}
            >
              <Download className="h-3.5 w-3.5" /> Save image
            </a>
            <button type="button" onClick={startAgain} className="inline-flex items-center gap-2 border px-4 py-2.5 text-xs text-[var(--pb-accent)]" style={{ borderColor: 'var(--pb-border)' }}>
              <RefreshCw className="h-3.5 w-3.5" /> Try another photo
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {cameraOpen ? (
              <>
                <button type="button" onClick={() => void capturePhoto()} className="inline-flex items-center gap-2 px-4 py-2.5 text-xs text-white" style={{ backgroundColor: 'var(--pb-accent)' }}>
                  <Camera className="h-3.5 w-3.5" /> Capture photo
                </button>
                <button type="button" onClick={closeCamera} className="inline-flex items-center gap-2 border px-4 py-2.5 text-xs" style={{ borderColor: 'var(--pb-border)' }}>
                  <X className="h-3.5 w-3.5" /> Cancel
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => void openCamera()} disabled={cameraBusy || state !== 'idle'} className="inline-flex items-center gap-2 px-4 py-2.5 text-xs text-white disabled:opacity-50" style={{ backgroundColor: 'var(--pb-accent)' }}>
                  <Camera className="h-3.5 w-3.5" /> {cameraBusy ? 'Opening camera…' : 'Take a photo'}
                </button>
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={state !== 'idle'} className="inline-flex items-center gap-2 border px-4 py-2.5 text-xs text-[var(--pb-accent)] disabled:opacity-50" style={{ borderColor: 'var(--pb-border)' }}>
                  <Upload className="h-3.5 w-3.5" /> Upload a photo
                </button>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleFileChange(event)} className="hidden" aria-label="Upload a photo" />
              </>
            )}
          </div>
        )}

        {photo && !result && state === 'idle' && !cameraOpen ? (
          <button type="button" onClick={startAgain} className="text-xs text-[var(--pb-text-secondary)] underline underline-offset-4">
            Choose a different photo
          </button>
        ) : null}

        {error ? (
          <p role="alert" className="flex items-start gap-2 text-xs leading-relaxed text-[#a12626]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        ) : null}
      </div>

      <aside className="space-y-4">
        <div className="border p-4" style={{ borderColor: 'var(--pb-border)' }}>
          <div className="flex gap-3">
            {productFrame ? <img src={productFrame.url} alt={product.name} className="h-24 w-24 object-contain" /> : null}
            <div className="min-w-0 pt-1">
              <p className="text-xs text-[var(--pb-text-muted)]">Selected piece</p>
              <p className="mt-1 text-sm text-[var(--pb-accent)]">{product.name}</p>
              <p className="mt-1 text-xs text-[var(--pb-text-secondary)]">{selectedVariant.colorName}</p>
              {!productFrame ? (
                <p className="mt-2 text-[11px] leading-relaxed text-[#a12626]">
                  A matching studio photo is not available for this colour yet.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs leading-relaxed text-[var(--pb-text-secondary)]">
          <p className="text-[var(--pb-accent)]">For the best result</p>
          <p>Face the camera in good light. Keep your shoulders and upper body visible, with no coat or bag covering the area where this piece would sit.</p>
          <p>Use a single-person photo. A front or slight three-quarter pose works best.</p>
        </div>

        {photo && !result ? (
          <div className="space-y-3 border-t pt-4" style={{ borderColor: 'var(--pb-border)' }}>
            <label className="flex items-start gap-2 text-xs leading-relaxed text-[var(--pb-text-secondary)]">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-black" />
              <span>
                I agree to send this photo to FASHN AI to generate this preview. The photo is not saved to my PabePabe account.
                {' '}<button type="button" onClick={onOpenPrivacy} className="underline underline-offset-2 text-[var(--pb-accent)]">Privacy details</button>.
              </span>
            </label>
            <button type="button" onClick={() => void generateTryOn()} disabled={!consent || !productFrame || state !== 'idle'} className="w-full px-4 py-3 text-xs uppercase tracking-[0.06em] text-white disabled:cursor-not-allowed disabled:opacity-40" style={{ backgroundColor: 'var(--pb-accent)' }}>
              Generate photo
            </button>
            <p className="text-[11px] leading-relaxed text-[var(--pb-text-muted)]">
              This is an AI-generated visual preview, not a size, scale or fit measurement. Bag details may not be reproduced exactly.
            </p>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
