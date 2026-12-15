import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ExternalLink, RotateCcw, X } from 'lucide-react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const MODEL_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/d26611a6-f849-497d-90ad-dfc792dcef2f.glb';
const REVIEW_SHEET_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_3D9n01XOnau0mp9G8sIiSIuAWCf/440ff61d-d9fe-411c-a246-f3a37cdfb1eb.jpg';

interface GlbReviewViewerProps {
  onClose: () => void;
}

type ViewerStatus = 'loading' | 'ready' | 'error';

function disposeObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      if (!material) return;
      const record = material as unknown as Record<string, unknown>;
      [
        'map',
        'normalMap',
        'roughnessMap',
        'metalnessMap',
        'aoMap',
        'bumpMap',
        'emissiveMap',
        'alphaMap',
        'clearcoatMap',
        'clearcoatRoughnessMap',
        'clearcoatNormalMap',
      ].forEach((key) => {
        const texture = record[key] as THREE.Texture | undefined;
        texture?.dispose?.();
      });
      material.dispose();
    });
  });
}

/**
 * Isolated review viewer for the PB14 photo-backed candidate.
 * It preserves source geometry and does not apply AR sizing or attachment transforms.
 */
export function GlbReviewViewer({ onClose }: GlbReviewViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<ViewerStatus>('loading');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [rawDimensions, setRawDimensions] = useState<THREE.Vector3 | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let animationFrame = 0;
    let loadedRoot: THREE.Object3D | null = null;
    let controls: OrbitControls | null = null;
    let renderer: THREE.WebGLRenderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f0f1f1');

    const camera = new THREE.PerspectiveCamera(36, 1, 0.001, 100);
    const hemisphere = new THREE.HemisphereLight(0xffffff, 0x555866, 1.7);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-2, 3, 4);
    const fill = new THREE.DirectionalLight(0xcbd5e1, 0.9);
    fill.position.set(3, 1, -2);
    scene.add(hemisphere, key, fill);

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      mount.appendChild(renderer.domElement);
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'WebGL could not be initialised in this browser.'
      );
      return;
    }

    const resize = () => {
      if (disposed) return;
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }

        loadedRoot = gltf.scene;
        loadedRoot.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(loadedRoot);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        bounds.getSize(size);
        bounds.getCenter(center);
        setRawDimensions(size.clone());

        // Centre for orbiting only. Do not rescale, reorient or alter mesh geometry.
        loadedRoot.position.sub(center);
        scene.add(loadedRoot);

        const sphere = new THREE.Sphere();
        bounds.getBoundingSphere(sphere);
        const radius = Math.max(sphere.radius, 0.05);
        const distance =
          radius / Math.sin(THREE.MathUtils.degToRad(camera.fov * 0.5)) * 1.55;
        camera.position.set(distance * 0.85, distance * 0.45, distance * 1.15);
        camera.near = Math.max(distance / 1000, 0.001);
        camera.far = Math.max(distance * 50, 100);
        camera.updateProjectionMatrix();

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.075;
        controls.target.set(0, 0, 0);
        controls.minDistance = radius * 0.55;
        controls.maxDistance = radius * 12;
        controls.update();
        controls.saveState();
        controlsRef.current = controls;
        setStatus('ready');
      },
      (event) => {
        if (disposed) return;
        if (event.total > 0) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
      (error) => {
        if (disposed) return;
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'The model could not be fetched. The host may be blocking cross-origin requests.'
        );
      }
    );

    const animate = () => {
      if (disposed) return;
      animationFrame = window.requestAnimationFrame(animate);
      controls?.update();
      renderer.render(scene, camera);
    };
    animate();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('keydown', onKeyDown);
      resizeObserver.disconnect();
      controls?.dispose();
      if (controlsRef.current === controls) controlsRef.current = null;
      if (loadedRoot) disposeObject(loadedRoot);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onClose]);

  const formatDimension = (value: number) => (value * 100).toFixed(1) + ' cm';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flute-model-review-title"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-3 sm:p-6"
      data-testid="flute-boston-model-review"
    >
      <section className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <div className="mb-1 text-[10px] uppercase tracking-[0.16em] text-neutral-500">
              PB14 / 3D asset review
            </div>
            <h2 id="flute-model-review-title" className="font-display text-lg text-neutral-950">
              Flute Boston — Black Croc
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Photo-backed review candidate · not calibrated for live try-on
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D model review"
            className="shrink-0 border border-black/15 p-2 text-neutral-700 hover:bg-neutral-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="relative min-h-[360px] flex-1 bg-[#f0f1f1]">
          <div ref={mountRef} className="h-[54vh] min-h-[360px] w-full sm:h-[64vh]" />
          {status === 'loading' && (
            <div
              aria-live="polite"
              className="absolute inset-x-0 bottom-4 mx-auto w-fit bg-white/95 px-4 py-2 text-xs text-neutral-700 shadow"
            >
              Loading 3D model{progress > 0 ? ' · ' + progress + '%' : '…'}
            </div>
          )}
          {status === 'error' && (
            <div className="absolute inset-x-4 bottom-4 mx-auto max-w-xl border border-red-200 bg-white px-4 py-3 text-xs text-red-800 shadow">
              <strong className="block">Model could not be displayed.</strong>
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <footer className="grid gap-3 border-t border-black/10 px-5 py-4 text-xs text-neutral-600 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7">
          <div className="space-y-1">
            {rawDimensions ? (
              <p className="font-mono">
                Raw model envelope: {formatDimension(rawDimensions.x)} ×{' '}
                {formatDimension(rawDimensions.y)} × {formatDimension(rawDimensions.z)}
                <span className="ml-2 text-neutral-400">includes strap; not physical calibration</span>
              </p>
            ) : (
              <p>Drag to rotate · Scroll to zoom · Right-drag to pan</p>
            )}
            <p className="text-[11px] text-neutral-500">
              Body geometry, opposite gusset, scale and carry anchors still require physical verification.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={REVIEW_SHEET_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-black"
            >
              Six-view sheet <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={MODEL_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-black"
            >
              Original GLB <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => controlsRef.current?.reset()}
              className="inline-flex items-center gap-1.5 border border-black/15 px-3 py-1.5 hover:bg-neutral-100"
              disabled={status !== 'ready'}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset view
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
