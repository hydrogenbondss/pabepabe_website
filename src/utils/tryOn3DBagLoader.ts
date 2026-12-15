import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { ProductItem, ProductVariant } from '../types/store';
import { buildFluteBostonDiagnosticModel } from './fluteBostonDiagnosticModel';

export interface TryOn3DBagAsset {
  handle: string;
  variantName: string;
  isDiagnosticPlaceholder: boolean;
  root: THREE.Group;
  bodySizeMeters: { width: number; height: number; depth: number };
  anchors: {
    shoulderApexLocal: THREE.Vector3;
    handGripLocal: THREE.Vector3;
    torsoContactLocal: THREE.Vector3;
  };
  dispose: () => void;
}

export interface TryOn3DProductSupport {
  supported: boolean;
  isDiagnosticPlaceholder: boolean;
  requiredColorName: string | null;
  reason?: string;
}

const PHASE1_DIAGNOSTIC_HANDLE = 'fluet-boston';
const PHASE1_DIAGNOSTIC_COLOR = 'Black Croc';

/**
 * Checks whether a product/colorway pair is backed by a verified 3D GLB asset
 * or the authorized Phase 1 diagnostic 3D Flute Boston (Black Croc) rig.
 * Never falls back to 2D PNG overlays or flat sprites.
 */
export function evaluateTryOn3DProductSupport(
  product: ProductItem,
  selectedVariant: ProductVariant
): TryOn3DProductSupport {
  if (product.glbUrl) {
    return {
      supported: true,
      isDiagnosticPlaceholder: false,
      requiredColorName: null,
    };
  }

  if (product.handle === PHASE1_DIAGNOSTIC_HANDLE) {
    const isBlackCroc =
      selectedVariant.colorName.trim().toLowerCase() === PHASE1_DIAGNOSTIC_COLOR.toLowerCase();
    if (isBlackCroc) {
      return {
        supported: true,
        isDiagnosticPlaceholder: true,
        requiredColorName: PHASE1_DIAGNOSTIC_COLOR,
      };
    }
    return {
      supported: false,
      isDiagnosticPlaceholder: true,
      requiredColorName: PHASE1_DIAGNOSTIC_COLOR,
      reason: `Phase 1 3D live fitting is calibrated exclusively for ${product.name} in ${PHASE1_DIAGNOSTIC_COLOR}.`,
    };
  }

  return {
    supported: false,
    isDiagnosticPlaceholder: false,
    requiredColorName: null,
    reason: `Live 3D fitting is currently in Phase 1 validation on Flute Boston — Black Croc while dedicated 3D assets are authored for ${product.name}.`,
  };
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!mat) continue;
        const m = mat as unknown as Record<string, unknown>;
        for (const key of [
          'map',
          'normalMap',
          'roughnessMap',
          'metalnessMap',
          'aoMap',
          'bumpMap',
          'emissiveMap',
          'clearcoatMap',
          'clearcoatRoughnessMap',
          'clearcoatNormalMap',
        ]) {
          const tex = m[key] as THREE.Texture | undefined;
          tex?.dispose?.();
        }
        mat.dispose();
      }
    }
  });
}

function findNamedAnchor(
  root: THREE.Object3D,
  name: string,
  fallback: THREE.Vector3
): THREE.Vector3 {
  const node = root.getObjectByName(name);
  if (!node) return fallback.clone();
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  node.getWorldPosition(v);
  root.worldToLocal(v);
  return v;
}

/**
 * Unified 3D asset loader: loads a genuine `.glb` model whenever `product.glbUrl` is configured
 * (via GLTFLoader + Draco + KTX2), or builds the temporary diagnostic 3D Flute Boston model
 * using the exact same coordinate & anchor contract so the future `.glb` swaps in with zero
 * tracking or renderer changes.
 */
export async function loadTryOn3DBagAsset(
  renderer: THREE.WebGLRenderer,
  product: ProductItem,
  variant: ProductVariant
): Promise<TryOn3DBagAsset> {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  if (product.glbUrl) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/three/draco/');
    const ktx2Loader = new KTX2Loader();
    ktx2Loader.setTranscoderPath('/three/basis/');
    ktx2Loader.detectSupport(renderer);

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);
    gltfLoader.setKTX2Loader(ktx2Loader);

    try {
      const gltf = await gltfLoader.loadAsync(product.glbUrl);
      const sceneRoot = gltf.scene;
      sceneRoot.updateMatrixWorld(true);

      // Measure body bounds (prefer explicit `bounds_body_ref` node if authored in GLB)
      const boundsRef = sceneRoot.getObjectByName('bounds_body_ref') ?? sceneRoot;
      const box = new THREE.Box3().setFromObject(boundsRef);
      const rawSize = new THREE.Vector3();
      box.getSize(rawSize);
      const rawCenter = new THREE.Vector3();
      box.getCenter(rawCenter);

      const targetWidthM = Math.max(0.06, product.widthCm / 100);
      const uniformScale = rawSize.x > 1e-4 ? targetWidthM / rawSize.x : 1;

      const wrapper = new THREE.Group();
      wrapper.name = `GLB_${product.handle}`;
      sceneRoot.scale.multiplyScalar(uniformScale);
      sceneRoot.position.set(
        -rawCenter.x * uniformScale,
        -box.min.y * uniformScale,
        -rawCenter.z * uniformScale
      );
      wrapper.add(sceneRoot);
      wrapper.updateMatrixWorld(true);

      const bodyHeightM = Math.max(0.06, product.heightCm / 100);
      const bodyDepthM = Math.max(0.04, rawSize.z * uniformScale);

      sceneRoot.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const std = mat as THREE.MeshStandardMaterial;
            if (std?.map) std.map.anisotropy = maxAniso;
          }
        }
      });

      const anchors = {
        shoulderApexLocal: findNamedAnchor(
          wrapper,
          'anchor_shoulder_apex',
          new THREE.Vector3(0, bodyHeightM + 0.25, 0)
        ),
        handGripLocal: findNamedAnchor(
          wrapper,
          'anchor_hand_grip',
          new THREE.Vector3(0, bodyHeightM + 0.24, 0)
        ),
        torsoContactLocal: findNamedAnchor(
          wrapper,
          'anchor_torso_contact',
          new THREE.Vector3(0, bodyHeightM * 0.58, -bodyDepthM * 0.5)
        ),
      };

      return {
        handle: product.handle,
        variantName: variant.colorName,
        isDiagnosticPlaceholder: false,
        root: wrapper,
        bodySizeMeters: {
          width: targetWidthM,
          height: bodyHeightM,
          depth: bodyDepthM,
        },
        anchors,
        dispose: () => {
          disposeObject3D(wrapper);
        },
      };
    } finally {
      dracoLoader.dispose();
      ktx2Loader.dispose();
    }
  }

  const support = evaluateTryOn3DProductSupport(product, variant);
  if (!support.supported) {
    throw new Error(support.reason || 'Live 3D asset unavailable for this product.');
  }

  const diagnostic = buildFluteBostonDiagnosticModel(maxAniso);
  return {
    handle: product.handle,
    variantName: variant.colorName,
    isDiagnosticPlaceholder: true,
    root: diagnostic.root,
    bodySizeMeters: diagnostic.bodySizeMeters,
    anchors: diagnostic.anchors,
    dispose: diagnostic.dispose,
  };
}
