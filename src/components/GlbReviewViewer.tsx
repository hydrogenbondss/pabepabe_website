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

interface MeshEntry {
  id: string;
  name: string;
  dimensions: THREE.Vector3;
  visible: boolean;
}

type ViewerStatus = 'loading' | 'ready' | 'error';

function disposeObject(root: THREE.Object3D): void {
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;

    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      if (!material || disposedMaterials.has(material)) return;
      disposedMaterials.add(material);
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
        if (texture && !disposedTextures.has(texture)) {
          disposedTextures.add(texture);
          texture.dispose();
        }
      });
      material.dispose();
    });
  });
}

// The generated source node mixes the body and handle/strap in one mesh.
// This review-only split classifies whole triangles by their local-Z centroid.
// It preserves every source triangle; it does not cut, scale or repair the GLB.
const SHELL_SPLIT_LOCAL_Z_METRES = -0.35;

function splitGeneratedShellForReview(root: THREE.Object3D): boolean {
  let sourceMesh: THREE.Mesh | null = null;
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh && mesh.name.trim() === 'node_0') sourceMesh = mesh;
  });
  if (!sourceMesh?.geometry || !sourceMesh.geometry.attributes.position || !sourceMesh.parent) {
    return false;
  }

  const geometry = sourceMesh.geometry;
  const positions = geometry.getAttribute('position');
  const sourceIndex = geometry.index;
  const triangleCount = sourceIndex ? Math.floor(sourceIndex.count / 3) : Math.floor(positions.count / 3);
  if (triangleCount < 2) return false;

  const indexAt = (index: number) => (sourceIndex ? sourceIndex.getX(index) : index);
  let strapTriangleCount = 0;
  let bodyTriangleCount = 0;

  for (let triangle = 0; triangle < triangleCount; triangle += 1) {
    const offset = triangle * 3;
    const z =
      (positions.getZ(indexAt(offset)) +
        positions.getZ(indexAt(offset + 1)) +
        positions.getZ(indexAt(offset + 2))) /
      3;
    if (z < SHELL_SPLIT_LOCAL_Z_METRES) strapTriangleCount += 1;
    else bodyTriangleCount += 1;
  }

  if (!strapTriangleCount || !bodyTriangleCount) return false;

  const bodyIndices = new Uint32Array(bodyTriangleCount * 3);
  const strapIndices = new Uint32Array(strapTriangleCount * 3);
  let bodyOffset = 0;
  let strapOffset = 0;

  for (let triangle = 0; triangle < triangleCount; triangle += 1) {
    const offset = triangle * 3;
    const a = indexAt(offset);
    const b = indexAt(offset + 1);
    const c = indexAt(offset + 2);
    const z = (positions.getZ(a) + positions.getZ(b) + positions.getZ(c)) / 3;

    const target = z < SHELL_SPLIT_LOCAL_Z_METRES ? strapIndices : bodyIndices;
    const targetOffset = z < SHELL_SPLIT_LOCAL_Z_METRES ? strapOffset : bodyOffset;
    target[targetOffset] = a;
    target[targetOffset + 1] = b;
    target[targetOffset + 2] = c;
    if (z < SHELL_SPLIT_LOCAL_Z_METRES) strapOffset += 3;
    else bodyOffset += 3;
  }

  const makePart = (name: string, indices: Uint32Array) => {
    const partGeometry = geometry.clone();
    partGeometry.setIndex(new THREE.BufferAttribute(indices, 1));

    // BufferGeometry bounds normally include every source vertex, including ones
    // unused by this split index. Compute bounds from the part's own triangle indices.
    const partBounds = new THREE.Box3().makeEmpty();
    const boundPoint = new THREE.Vector3();
    for (let i = 0; i < indices.length; i += 1) {
      boundPoint.fromBufferAttribute(positions, indices[i]);
      partBounds.expandByPoint(boundPoint);
    }
    partGeometry.boundingBox = partBounds;
    const partSphere = new THREE.Sphere();
    partBounds.getBoundingSphere(partSphere);
    partGeometry.boundingSphere = partSphere;

    const part = new THREE.Mesh(partGeometry, sourceMesh!.material);
    part.name = name;
    part.position.copy(sourceMesh!.position);
    part.quaternion.copy(sourceMesh!.quaternion);
    part.scale.copy(sourceMesh!.scale);
    part.matrixAutoUpdate = sourceMesh!.matrixAutoUpdate;
    if (!part.matrixAutoUpdate) part.matrix.copy(sourceMesh!.matrix);
    part.castShadow = sourceMesh!.castShadow;
    part.receiveShadow = sourceMesh!.receiveShadow;
    part.frustumCulled = sourceMesh!.frustumCulled;
    part.renderOrder = sourceMesh!.renderOrder;
    part.layers.mask = sourceMesh!.layers.mask;
    return part;
  };

  const parent = sourceMesh.parent;
  parent.add(
    makePart('Generated body shell | split hypothesis', bodyIndices),
    makePart('Handle and strap | split hypothesis', strapIndices)
  );
  parent.remove(sourceMesh);
  geometry.dispose();
  return true;
}

/**
 * Isolated review viewer for the PB14 photo-backed candidate.
 * It preserves source geometry and does not apply AR sizing or attachment transforms.
 */
export function GlbReviewViewer({ onClose }: GlbReviewViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const meshObjectsRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const [status, setStatus] = useState<ViewerStatus>('loading');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [rawDimensions, setRawDimensions] = useState<THREE.Vector3 | null>(null);
  const [meshEntries, setMeshEntries] = useState<MeshEntry[]>([]);
  const [segmentationApplied, setSegmentationApplied] = useState(false);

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
        const splitApplied = splitGeneratedShellForReview(loadedRoot);
        setSegmentationApplied(splitApplied);
        loadedRoot.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(loadedRoot);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        bounds.getSize(size);
        bounds.getCenter(center);
        setRawDimensions(size.clone());

        const meshObjects = new Map<string, THREE.Object3D>();
        const inventory: MeshEntry[] = [];
        let meshIndex = 0;
        loadedRoot.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;

          const id = 'mesh-' + meshIndex;
          const sourceName = mesh.name.trim();
          const displayName =
            sourceName === 'node_0'
              ? 'Generated body + strap shell (one unsegmented mesh)'
              : sourceName
                  .replace('PB14 front photograph | curved surface', 'Front photograph surface')
                  .replace('PB14 rear photograph | curved surface', 'Rear photograph surface')
                  .replace('PB14 right gusset | curved original side photo', 'Right gusset photograph surface')
                  .replace('PB14 Interior | ', 'Interior | ') || 'Mesh ' + (meshIndex + 1);
          const meshBounds = new THREE.Box3().setFromObject(mesh);
          const meshSize = new THREE.Vector3();
          meshBounds.getSize(meshSize);

          meshObjects.set(id, mesh);
          inventory.push({
            id,
            name: displayName,
            dimensions: meshSize,
            visible: mesh.visible,
          });
          meshIndex += 1;
        });
        meshObjectsRef.current = meshObjects;
        setMeshEntries(inventory);

        // Centre for orbiting only. Do not rescale, reorient or alter mesh geometry.
        loadedRoot.position.sub(center);
        loadedRoot.updateMatrixWorld(true);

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
      meshObjectsRef.current.clear();
      if (loadedRoot) disposeObject(loadedRoot);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onClose]);

  const formatDimension = (value: number) => (value * 100).toFixed(1) + ' cm';

  const toggleMesh = (id: string, visible: boolean) => {
    const target = meshObjectsRef.current.get(id);
    if (!target) return;
    target.visible = visible;
    setMeshEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, visible } : entry))
    );

    const bounds = new THREE.Box3();
    meshObjectsRef.current.forEach((object) => {
      if (object.visible) bounds.expandByObject(object);
    });
    const size = new THREE.Vector3();
    if (!bounds.isEmpty()) bounds.getSize(size);
    setRawDimensions(size);
  };

  const setAllMeshesVisible = (visible: boolean) => {
    meshObjectsRef.current.forEach((object) => {
      object.visible = visible;
    });
    setMeshEntries((current) => current.map((entry) => ({ ...entry, visible })));
    const bounds = new THREE.Box3();
    meshObjectsRef.current.forEach((object) => {
      if (object.visible) bounds.expandByObject(object);
    });
    const size = new THREE.Vector3();
    if (!bounds.isEmpty()) bounds.getSize(size);
    setRawDimensions(size);
  };

  const visibleMeshCount = meshEntries.filter((entry) => entry.visible).length;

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

        <div className="relative grid min-h-[360px] flex-1 grid-cols-1 bg-[#f0f1f1] lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="relative min-h-[360px]">
            <div ref={mountRef} className="h-[48vh] min-h-[360px] w-full sm:h-[62vh]" />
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

          <aside className="max-h-[20vh] overflow-y-auto border-t border-black/10 bg-white px-4 py-3 lg:max-h-none lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-700">
                Mesh inventory
              </h3>
              <span className="font-mono text-[10px] text-neutral-500">
                {visibleMeshCount}/{meshEntries.length} visible
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-[10px] text-neutral-500">
              <button type="button" onClick={() => setAllMeshesVisible(true)} className="underline underline-offset-2 hover:text-black">
                Show all
              </button>
              <button type="button" onClick={() => setAllMeshesVisible(false)} className="underline underline-offset-2 hover:text-black">
                Hide all
              </button>
            </div>
            <p className="mt-3 border-l-2 border-neutral-300 pl-2 text-[10px] leading-relaxed text-neutral-500">
              {segmentationApplied
                ? 'Review-only split: whole triangles with local Z below −0.35 m are grouped as handle/strap; the rest are grouped as body shell. This is a geometric hypothesis, not a verified factory seam or physical calibration.'
                : 'The generated shell and strap remain combined in one mesh. The front, rear and right gusset photographs are separate overlays; there is no left-gusset photo mesh.'}
            </p>
            <ul className="mt-3 space-y-2">
              {meshEntries.map((entry) => (
                <li key={entry.id} className="border-b border-black/5 pb-2 last:border-0">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={entry.visible}
                      onChange={(event) => toggleMesh(entry.id, event.target.checked)}
                      className="mt-0.5 accent-black"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] text-neutral-800">{entry.name}</span>
                      <span className="mt-0.5 block font-mono text-[9px] text-neutral-500">
                        {formatDimension(entry.dimensions.x)} × {formatDimension(entry.dimensions.y)} × {formatDimension(entry.dimensions.z)}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
              {status === 'ready' && meshEntries.length === 0 && (
                <li className="text-[11px] text-neutral-500">No mesh objects were found.</li>
              )}
            </ul>
          </aside>
        </div>

        <footer className="grid gap-3 border-t border-black/10 px-5 py-4 text-xs text-neutral-600 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7">
          <div className="space-y-1">
            {rawDimensions ? (
              <p className="font-mono">
                Visible envelope: {formatDimension(rawDimensions.x)} ×{' '}
                {formatDimension(rawDimensions.y)} × {formatDimension(rawDimensions.z)}
                <span className="ml-2 text-neutral-400">model bounds, not physical calibration</span>
              </p>
            ) : (
              <p>Drag to rotate · Scroll to zoom · Right-drag to pan</p>
            )}
            <p className="text-[11px] text-neutral-500">
              Model units are displayed as centimetres per the asset handoff. Body geometry, opposite gusset, scale and carry anchors still require physical verification.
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
