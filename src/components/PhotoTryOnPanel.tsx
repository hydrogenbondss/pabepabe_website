import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { AlertCircle, Camera, ImagePlus, Upload, X } from 'lucide-react';
import type { ProductItem, ProductVariant } from '../types/store';

interface PhotoTryOnPanelProps {
  product: ProductItem;
  selectedVariant: ProductVariant;
  onOpenPrivacy: () => void;
}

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
  const [error, setError] = useState('');

  const preferredFrame = selectedVariant.noArchivePhoto
    ? undefined
    : product.images[selectedVariant.preferredFrameIndex];
  const productFrame = preferredFrame?.kind === 'studio' ? preferredFrame : undefined;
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
    setError('');
  }, [product.id, selectedVariant.id, closeCamera]);

  const choosePhoto = useCallback((nextPhoto: string) => {
    closeCamera();
    setPhoto(nextPhoto);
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


  const startAgain = () => {
    closeCamera();
    setPhoto(null);
    setError('');
  };

  return (
    <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(250px,0.82fr)]">
      <div className="space-y-4">
        <div>
          <p className="text-sm text-[var(--pb-accent)]">A photo of you, with the piece.</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--pb-text-secondary)]">
            Take a photo or upload a portrait. You can review the image here before using the Shopify photo try-on.
          </p>
        </div>

        <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden border bg-[#f4f4f2] sm:min-h-[420px]" style={{ borderColor: 'var(--pb-border)' }}>
          {cameraOpen ? (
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
        </div>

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
              <button type="button" onClick={() => void openCamera()} disabled={cameraBusy} className="inline-flex items-center gap-2 px-4 py-2.5 text-xs text-white disabled:opacity-50" style={{ backgroundColor: 'var(--pb-accent)' }}>
                <Camera className="h-3.5 w-3.5" /> {cameraBusy ? 'Opening camera…' : 'Take a photo'}
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-2 border px-4 py-2.5 text-xs text-[var(--pb-accent)]" style={{ borderColor: 'var(--pb-border)' }}>
                <Upload className="h-3.5 w-3.5" /> Upload a photo
              </button>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleFileChange(event)} className="hidden" aria-label="Upload a photo" />
            </>
          )}
        </div>

        {photo && !cameraOpen ? (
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

        {photo ? (
          <div className="space-y-3 border-t pt-4" style={{ borderColor: 'var(--pb-border)' }}>
            <p className="text-xs leading-relaxed text-[var(--pb-text-secondary)]">
              Your photo stays in this preview and is not uploaded or sent for processing.
            </p>
            <p className="text-[11px] leading-relaxed text-[var(--pb-text-muted)]">
              Photo generation will be provided by the Shopify product-page feature once the app and image service are configured.
            </p>
            <button type="button" onClick={onOpenPrivacy} className="text-xs text-[var(--pb-accent)] underline underline-offset-4">
              Privacy details
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
